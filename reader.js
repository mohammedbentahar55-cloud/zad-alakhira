// Metadata offsets are one-based verse IDs within each reading tradition.
let divisions = {},
  indexedEdition = "",
  lookup = [],
  pageNumber = 0;
const isPage = () => get("readingMode", "verse") === "page";
const groupNames = {
  surah: "السورة",
  juz: "الجزء",
  hizb: "الحزب",
  page: "الصفحة",
};
const division = (k, id) =>
  divisions[edition][k].findLastIndex((x) => x <= id) + 1;
let verseIds = new Map();
const globalId = (r) => verseIds.get(r) || 0;
function pageStart(p) {
  const d = divisions[edition];
  return d.page[p - 1] - (d.split[p] ? 1 : 0);
}
function pageRoute(p, id = pageStart(p), day = "") {
  return address(all[id - 1]) + "/" + day + "/" + p;
}
function resume() {
  const r = position(),
    p = get(editionKey("lastPage"), 0),
    id = globalId(r);
  return isPage() &&
    p > 0 &&
    p <= 604 &&
    id >= pageStart(p) &&
    id < (divisions[edition].page[p] || all.length + 1)
    ? pageRoute(p, id)
    : address(r);
}
function searchKey(t) {
  // Comparison key only. Display always uses the original verse string.
  return normalize(t)
    .replaceAll("ے", "ي")
    .replace(/[۞۩‏]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function expandedKey(t) {
  return searchKey(t.replace(/ٰ/gu, "ا"));
}
function directory() {
  const mode = isPage();
  return `<div class="bookModes">${["verse", "page"].map((k, i) => `<button data-book="${k}" aria-pressed="${mode === !!i}">${icon(i ? "book-open" : "list-checks")}${i ? "صفحات المصحف" : "آية بآية"}</button>`).join("")}</div>
 <div class="browse">${Object.entries(groupNames)
   .map(
     ([k, n]) =>
       `<button data-list="${k}" aria-pressed="${k === "surah"}">${n}</button>`,
   )
   .join("")}</div>
 <input id="filter" type="search" aria-label="بحث باسم السورة أو نص الآية" placeholder="ابحث باسم السورة أو بنص الآية…">
 <div id="results">${listing("surah")}</div>`;
}
function listing(k) {
  if (k === "surah")
    return chapters
      .map((c, i) =>
        link(
          "read/" + (i + 1) + "/1",
          num(i + 1) +
            " • " +
            c.name +
            " <small>" +
            num(c.verses.length) +
            " آية</small>",
          "chevron-left",
          "item",
        ),
      )
      .join("");
  return divisions[edition][k]
    .map((id, i) => {
      const page = k === "page",
        r = all[(page ? pageStart(i + 1) : id) - 1];
      return link(
        page ? pageRoute(i + 1) : address(r),
        groupNames[k] + " " + num(i + 1) + " <small>" + label(r) + "</small>",
        "chevron-left",
        "item",
      );
    })
    .join("");
}
function findText(value) {
  const q = searchKey(value),
    results = $("#results");
  if (!q) {
    results.innerHTML = listing($(".browse [aria-pressed=true]").dataset.list);
    return;
  }
  const surahs = chapters.flatMap((c, i) =>
    searchKey(c.name).includes(q)
      ? [link("read/" + (i + 1) + "/1", c.name, "book-open", "item")]
      : [],
  );
  if (indexedEdition !== edition) {
    lookup = chapters.flatMap((c, i) =>
      c.verses.map((text, j) => ({
        r: i + 1 + ":" + (j + 1),
        text,
        key: searchKey(text),
        expanded: expandedKey(text),
      })),
    );
    indexedEdition = edition;
  }
  const hits = lookup.filter(
    (x) => x.key.includes(q) || x.expanded.includes(q),
  );
  results.innerHTML =
    surahs.join("") +
    '<p role="status">نتائج الآيات • ' +
    num(hits.length) +
    "</p>";
  let start = 0;
  function more() {
    $("#moreHits")?.remove();
    results.insertAdjacentHTML(
      "beforeend",
      hits
        .slice(start, start + 25)
        .map((x) =>
          link(
            address(x.r),
            "<small>" + label(x.r) + "</small><bdi>" + esc(x.text) + "</bdi>",
            null,
            "item verseHit",
          ),
        )
        .join(""),
    );
    start += 25;
    if (start < hits.length) {
      results.insertAdjacentHTML(
        "beforeend",
        '<button id="moreHits">عرض المزيد</button>',
      );
      $("#moreHits").onclick = more;
    }
  }
  more();
}
function controls() {
  return `<div class="readingBar">${link("quran", "الفهرس", "book-open")}
 <button data-book="${isPage() ? "verse" : "page"}">${isPage() ? "آية بآية" : "المصحف"}</button>
 <button id="fontPanel" aria-expanded="false" aria-controls="readOptions">الخط</button>
 <button id="focusRead">${document.body.classList.contains("focused") ? "خروج" : "ملء الشاشة"}</button>
 <small id="readingPlace" aria-label="موضع القراءة"></small><div id="readOptions" hidden><label>حجم الخط<input type="range" min="22" max="50" id="readerSize" value="${get("readerSize", 31)}"></label><button id="night" aria-pressed="${get("dark", false)}">${icon("moon-star")}ليلي</button></div></div>`;
}
function pageReader() {
  const d = divisions[edition],
    id = globalId(arg + ":" + part);
  if (!id) return link("quran", "العودة إلى الفهرس", "book-open");
  const bits = location.hash.split("/"),
    day = bits[3] || "",
    plan = activePlan();
  const limited = currentPortion(plan, day);
  const [low, high] = limited ? [limited.lo, limited.hi] : [1, all.length];
  if (id < low || id > high)
    return link("plan", "العودة إلى الختمة", "book-marked");
  let p = division("page", id);
  if (+bits[4] === p + 1 && d.split[p + 1] && id === pageStart(p + 1)) p++;
  if (limited) p = Math.max(limited.first, Math.min(p, limited.last));
  pageNumber = p;
  const first = Math.max(low, pageStart(p)),
    last = Math.min(high, (d.page[p] || all.length + 1) - 1);
  const marks = bookmarks();
  let body = "";
  for (let i = first; i <= last; i++) {
    const r = all[i - 1],
      [s, v] = r.split(":").map(Number),
      c = chapters[s - 1];
    if (v === 1)
      body +=
        `<h2>۞ سورة ${c.name} ۞</h2>` +
        (edition === "warsh" && s !== 9
          ? `<div class="basmala">${warsh.bismillah}</div>`
          : "");
    const from = i === pageStart(p) ? d.split[p] || 0 : 0;
    const until = i === pageStart(p + 1) ? d.split[p + 1] : undefined;
    const text = c.verses[v - 1].slice(from, until);
    body +=
      `<bdi class="segment" data-ref="${r}" id="v${i}">${text}</bdi>` +
      (until
        ? ""
        : `<button class="medal" data-do="mark:${r}" aria-label="حفظ ${label(r)}" aria-pressed="${marks.includes(r)}">${num(v)}</button> `);
  }
  const prev = p > (limited?.first || 1);
  const after = p < (limited?.last || 604);
  return `<section class="leaf"><div class="folio"><small>${chapters[+all[first - 1].split(":")[0] - 1].name} • ${edition === "warsh" ? "ورش" : "حفص"}</small><small>الجزء ${num(division("juz", first))} • الحزب ${num(division("hizb", first))}</small></div>
 <div class="scripture">${body}</div><div class="folio bottom">${prev ? link(pageRoute(p - 1, Math.max(low, pageStart(p - 1)), day), "السابقة", "chevron-right") : "<div></div>"}
 <label>صفحة <select id="folioJump">${d.page.map((_, j) => (!limited || (j + 1 >= limited.first && j + 1 <= limited.last) ? `<option value="${pageRoute(j + 1, Math.max(low, pageStart(j + 1)), day)}" ${j + 1 === p ? "selected" : ""}>${num(j + 1)}</option>` : "")).join("")}</select></label>
 ${after ? link(pageRoute(p + 1, pageStart(p + 1), day), "التالية", "chevron-left") : limited ? link("plan/" + day, "ختمتي", "check") : "<div></div>"}</div></section>
 <small>حدود الصفحات وفق مصحف المدينة. تتغيّر الأسطر مع حجم الخط. اضغط رقم الآية لحفظها.</small>${source}`;
}
let readingY = 0;
function rememberReading(ref, folio = 0) {
  readingY = scrollY;
  const id = globalId(ref);
  if (!id) return;
  const page = folio || division("page", id);
  const index = location.hash.split("/")[3];
  const plan = index ? activePlan() : null;
  const range = currentPortion(plan, index);
  if (
    range &&
    id >= range.lo &&
    id <= range.hi &&
    !plan.done.includes(+index)
  ) {
    plan.positions ??= {};
    plan.positions[index] = {
      id,
      page: Math.max(range.first, Math.min(range.last, page)),
    };
    save(editionKey("plan"), plan);
  }
  save(editionKey("position"), ref);
  save(editionKey("lastPage"), folio);
  const status = $("#readingPlace");
  if (status)
    status.textContent = [
      edition === "hafs" ? "حفص" : "ورش",
      "جزء " + num(division("juz", id)),
      "حزب " + num(division("hizb", id)),
      "ص " + num(page),
    ].join("  •  ");
}
function trackPage() {
  const target = $("#v" + globalId(arg + ":" + part));
  if (!target) return;
  const record = (el) => {
    rememberReading(el.dataset.ref, pageNumber);
  };
  record(target);
  if (target === $(".segment")) $(".readingBar").scrollIntoView();
  else target.scrollIntoView();
  // Near the bottom scrollIntoView is clamped. Don't let a neighbouring
  // verse in the initial observer frame replace the requested reference.
  readingY = scrollY;
  observer = new IntersectionObserver(
    (entries) => {
      if (Math.abs(scrollY - readingY) < 5) return;
      readingY = scrollY;
      const visible = entries.find(
        (x) => x.isIntersecting && x.target.isConnected,
      );
      if (visible) record(visible.target);
    },
    { rootMargin: "-85px 0px -" + Math.max(0, innerHeight - 110) + "px 0px" },
  );
  document.querySelectorAll(".segment").forEach((x) => observer.observe(x));
}
function focusRead(on) {
  document.body.classList.toggle("focused", on);
  if ($("#focusRead")) $("#focusRead").textContent = on ? "خروج" : "ملء الشاشة";
  if (on) document.documentElement.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement)
    document.exitFullscreen().catch(() => {});
}
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) focusRead(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("focused"))
    focusRead(false);
});
$("main").addEventListener("click", (e) => {
  const b = e.target.closest("button,a");
  if (!b) return;
  if (b.dataset.list) {
    document
      .querySelectorAll(".browse button")
      .forEach((el) => el.setAttribute("aria-pressed", el === b));
    $("#filter").value = "";
    $("#results").innerHTML = listing(b.dataset.list);
  }
  if (route === "quran" && b.getAttribute("href")?.includes("//"))
    save("readingMode", "page");
  if (b.dataset.book) {
    save("readingMode", b.dataset.book);
    if (route === "read") {
      const day = location.hash.split("/")[3];
      const ref = position(),
        id = globalId(ref);
      const p = +location.hash.split("/")[4];
      const dest =
        "#" +
        (isPage() &&
        p >= 1 &&
        p <= 604 &&
        pageStart(p) <= id &&
        id < (divisions[edition].page[p] || all.length + 1)
          ? pageRoute(p, id, day || "")
          : address(ref) + (day ? "/" + day : ""));
      if (location.hash !== dest) {
        location.hash = dest;
        return;
      }
    }
    render();
  }
  if (b.id === "focusRead")
    focusRead(!document.body.classList.contains("focused"));
  if (b.id === "fontPanel") {
    const opts = $("#readOptions");
    opts.hidden = !opts.hidden;
    b.setAttribute("aria-expanded", !opts.hidden);
  }
  if (b.id === "night") {
    save("dark", !get("dark", false));
    theme();
    b.setAttribute("aria-pressed", get("dark", false));
  }
});
$("main").addEventListener("input", (e) => {
  if (e.target.id === "readerSize") {
    save("readerSize", +e.target.value);
    theme();
  }
});
$("main").addEventListener("change", (e) => {
  if (e.target.id === "folioJump") location.hash = e.target.value;
});
