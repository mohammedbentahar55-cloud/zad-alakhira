function panelArt(key) {
  const drawing = {
    morning: `<circle cx="48" cy="41" r="23" fill="#ffbd40"/><circle cx="42" cy="34" r="13" fill="#ffcf61"/>
      <path d="M48 5v7m-23 1 5 6M12 34l7 2m52-22-5 6m18 14-7 2" stroke="#e49a2c" stroke-linecap="round" stroke-width="4"/>
      <path d="M7 54Q25 42 47 57T89 48V68Q51 87 7 68Z" fill="#a5c26b"/>
      <path d="M7 58Q29 74 60 56Q76 48 89 54V68Q47 86 7 68Z" fill="#568e59"/>
      <path d="M25 65h32m-18 6h21" stroke="#ffeaa4" stroke-width="3" stroke-linecap="round"/>`,
    evening: `<circle cx="48" cy="42" r="36" fill="#495b8e"/>
      <path fill="#ffe4a1" d="M57 13A24 24 0 1 0 72 48 23 23 0 0 1 57 13"/>
      <path d="m67 21 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff2bf"/>
      <g fill="#fff"><circle cx="29" cy="28" r="2"/><circle cx="55" cy="39" r="1.6"/><circle cx="23" cy="42" r="1.6"/></g>
      <path d="M9 68q-2-13 12-14 9-21 25-3 15-2 15 14H11Z" fill="#c6d9fb"/>
      <path d="M34 73q-1-12 13-12 8-19 23-6 19-2 18 18Z" fill="#fffaf1"/>`,
    qibla: `<circle cx="48" cy="42" r="35" fill="#d69e43"/><circle cx="48" cy="42" r="30" fill="#fff9e9"/>
      <circle cx="48" cy="42" r="25" fill="none" stroke="#679d83" stroke-width="4" stroke-dasharray="2 7.817"/>
      <g transform="rotate(34 48 42)"><path d="M48 13 37 42h22Z" fill="#1c7667"/><path d="M48 71 37 42h22Z" fill="#e7ad4b"/>
      <path d="M48 13v58l11-29Z" fill="#173c35" opacity=".2"/></g><circle cx="48" cy="42" r="5" fill="#fff9e9" stroke="#2d655d" stroke-width="3"/>`,
    counter: `<path d="M55 67l17-12 5 8-16 10Z" fill="#b77e2f"/><path d="M70 59q15-5 18 15l-17-2-4-9" fill="#d9a043"/>
      ${Array.from({length:17},(_,i)=>{const a=2*Math.PI*i/17;return `<g transform="translate(${44+29*Math.cos(a)} ${40+29*Math.sin(a)})"><circle r="5.6" fill="${i%6===0?"#c78c30":"#337565"}"/><circle cx="-1" cy="-1" r="4.2" fill="${i%6===0?"#f6c768":"#599f88"}"/><circle cx="-2" cy="-2.5" r="1.4" fill="#fff" opacity=".7"/></g>`}).join("")}
      <path d="M46 71h17" stroke="#bd8939" stroke-width="6" stroke-linecap="round"/>`,
    hisn: `<g transform="rotate(-10 48 43)"><rect x="19" y="8" width="56" height="69" rx="6" fill="#24544d"/>
      <rect x="23" y="63" width="51" height="10" rx="3" fill="#fff8dc"/><path d="M52 66h10v15l-5-4-5 4Z" fill="#d49135"/>
      <rect x="19" y="6" width="56" height="59" rx="5" fill="#37816e"/><rect x="28" y="11" width="42" height="49" rx="3" fill="none" stroke="#f1cf78" stroke-width="2"/>
      <path d="m49 18 6 8 9 3-3 7 3 7-9 3-6 8-6-8-9-3 3-7-3-7 9-3Z" fill="#efcb74"/><circle cx="49" cy="36" r="8" fill="#256b57"/><path d="m49 30 4 6-4 6-4-6Z" fill="#fff2b8"/></g>`,
    daily: `<rect x="18" y="13" width="60" height="63" rx="8" fill="#629452"/><rect x="24" y="19" width="48" height="51" rx="4" fill="#fffdf0"/>
      <rect x="34" y="8" width="28" height="15" rx="5" fill="#dcaa4f"/><circle cx="48" cy="12" r="5" fill="#ffefbb"/>
      <path d="m31 33 3 3 6-7m-9 17 3 3 6-7m-9 17 3 3 6-7" stroke="#488054" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M46 34h17M46 47h17M46 60h12" stroke="#a8bea0" stroke-width="4" stroke-linecap="round"/>`,
    alerts: `<circle cx="48" cy="68" r="9" fill="#a86930"/><circle cx="48" cy="16" r="8" fill="none" stroke="#b97d35" stroke-width="5"/>
      <path d="M17 63q9-10 9-23a22 22 0 0 1 44 0q0 13 9 23Z" fill="#e8a63b"/>
      <path d="M34 51q-2-19 10-24" stroke="#ffdd87" stroke-linecap="round" stroke-width="7"/>
      <rect x="14" y="59" width="68" height="9" rx="5" fill="#b97b32"/>
      <path d="M18 23q-6 6-6 17m66-17q6 6 6 17" stroke="#d09343" stroke-width="4" stroke-linecap="round"/>`,
    saved: `<path fill="#386995" d="M32 14q0-6 6-6h33q6 0 6 6v54L54 56 32 68Z"/>
      <path fill="#61a1ca" stroke="#eefaff" stroke-width="3" d="M18 25q0-6 6-6h33q6 0 6 6v54L41 65 18 79Z"/>
      <path fill="#ffdf84" d="m41 27 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z"/>`,
    prayer: `<circle cx="48" cy="43" r="34" fill="#4384a6"/><circle cx="48" cy="43" r="28" fill="#fffaf0"/><path d="M48 20v4m0 38v4M25 43h4m38 0h4" stroke="#c59143" stroke-width="4" stroke-linecap="round"/><path d="M48 29v14l13 8" stroke="#255674" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="43" r="4" fill="#e2ae4e"/>`,
    install: `<rect x="24" y="5" width="48" height="75" rx="9" fill="#326d84"/><rect x="29" y="10" width="38" height="58" rx="5" fill="#f7feff"/><circle cx="48" cy="74" r="3" fill="#e4bd69"/><path d="M48 21v26m-10-9 10 10 10-10M36 57h24" stroke="#438e79" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    settings: `<circle cx="48" cy="43" r="35" fill="#677db1"/><path d="M26 29h44M26 43h44M26 57h44" stroke="#f7f8ff" stroke-width="4" stroke-linecap="round"/><g stroke="#4b5985" stroke-width="2" fill="#ffcf75"><circle cx="40" cy="29" r="6"/><circle cx="58" cy="43" r="6"/><circle cx="34" cy="57" r="6"/></g>`,
    quran: `<path d="M10 58 76 78m10-20L20 78" stroke-width="7" stroke-linecap="round" stroke="#a96f3c"/><path fill="#328069" d="M6 22q20-6 42 6 22-12 42-6v37L48 69 6 59Z"/><path fill="#fffbe8" stroke="#dca84d" stroke-width="2" d="M11 15q22-3 37 10 15-13 37-10v37q-22 1-37 10-15-9-37-10ZM48 25v37"/><path d="M18 26l22 7m-22 3 22 6m16-9 21-7m-21 16 21-6" stroke="#7aaa90" stroke-width="3" stroke-linecap="round"/>`,
    plan: `<circle cx="48" cy="43" r="30" fill="#fffdf5" stroke="#bad49c" stroke-width="8"/><circle cx="48" cy="43" r="30" fill="none" stroke="#51865c" stroke-width="8" stroke-linecap="round" stroke-dasharray="132 190" transform="rotate(-90 48 43)"/><path d="m33 43 10 10 20-22" stroke="#d29b40" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    listen: `<path d="M16 54V42a32 32 0 0 1 64 0v12" fill="none" stroke="#285a77" stroke-width="9"/>
      <path d="M18 33Q48 -9 78 33" fill="none" stroke="#e8c177" stroke-width="3"/>
      <g fill="#397da1" stroke="#fff6d9" stroke-width="2"><rect x="9" y="43" width="18" height="30" rx="8"/><rect x="69" y="43" width="18" height="30" rx="8"/></g>
      <path d="M34 52v9m7-18v27m7-35v42m7-31v21m7-16v10" stroke="#327696" stroke-width="4" stroke-linecap="round"/>`,
    tafsir: `<path fill="#30755c" d="M5 29q25-2 43 8 18-10 43-8v43q-27-4-43 7Q28 68 5 72Z"/>
      <path fill="#fffdf0" stroke="#c59646" stroke-width="2" d="M10 21q20-2 38 10 18-12 38-10v43q-18-2-38 8-19-10-38-8Z"/>
      <path d="M48 31v41M18 33l22 6m-22 3 22 6m-22 3 22 6m16-18 21-6m-21 15 21-6m-21 15 21-6" stroke="#78a98a" stroke-width="2.7" stroke-linecap="round"/>
      <path fill="#cf8e38" d="M62 14h10v28l-5-5-5 5Z"/>`,
    ramadan: `<path fill="#f5bf58" d="M51 6a36 36 0 1 0 34 51A34 34 0 0 1 51 6Z"/>
      <path stroke="#976333" stroke-width="2" d="M64 5v18m0 46v9"/>
      <path d="M46 37l18-16 18 16-5 26-13 8-13-8Z" fill="#a66435"/>
      <path d="M51 39h26l-4 21-9 5-9-5Z" fill="#ffe89f"/>
      <path d="M60 39l1 23m7-23-1 23" stroke="#ca8f34" stroke-width="3"/>
      <path fill="#fffceb" d="M61 49l3-7 3 7-3 9Z"/>`,
    friday: `<circle cx="36" cy="36" r="26" fill="#fff6d4"/>
      <path fill="#479788" d="M8 72V45h8q0-18 23-29 24 12 24 29h8v27Z"/>
      <path d="M39 16V7m-25 38h52" stroke="#ba883b" stroke-width="3"/>
      <path d="M10 49h59v25H10zm60-20h13v45H70z" fill="#fffae6" stroke="#c99e54" stroke-width="1.6"/>
      <path d="M67 28l10-20 9 20Z" fill="#368778"/>
      <path fill="#43736a" d="M31 74V61l9-8 8 8v13Zm-14-8v-8l4-4 4 4v8zm37 0v-8l4-4 4 4v8z"/>
      <path d="M66 34h21M6 74h81" stroke="#b28a48" stroke-width="3" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 96 88" aria-hidden="true"><ellipse cx="48" cy="77" rx="38" ry="5" fill="#344e41" opacity=".11"/>${drawing[key==="qiyam"?"ramadan":key]}<path fill="#c49646" d="M11 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM87 8l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/></svg>`;
}
const cardDetails = {
  listen:[0,"تلاوة وتحميل"],tafsir:[1,"سورة وآية"],qiyam:[2,"الثلث الأخير"],friday:[3,"الكهف والأذكار"],
  morning:[2,"بداية اليوم"],evening:[4,"ختام اليوم"],qibla:[3,"تحديد الاتجاه"],counter:[1,"عدّ التسبيحات"],
  hisn:[3,"أدعية وأذكار"],daily:[1,"متابعة عباداتي"],saved:[0,"مواضع محفوظة"],alerts:[2,"الأذان والتنبيهات"],
  prayer:[0,"مواقيت اليوم"],install:[0,"التثبيت والتنزيل"],settings:[4,"المظهر والخصوصية"],
  quran:[3,"قراءة وبحث"],plan:[1,"الورد والتقدّم"]
};
function featureCard(k) {
  const [tone,subtitle]=cardDetails[k];
  return `<a class="feature f${tone}" href="#${k}">${panelArt(k)}<strong>${pages[k][0]}</strong><small>${subtitle}</small></a>`;
}
function featureCards(keys=tools) {
  return '<div class="specials">'+keys.map(featureCard).join("")+'</div>';
}
function qiyamView() {
  // Keep the same night and check-in across midnight until local Fajr.
  const today = date();
  const start = Date.now() < times(today)[0].t ? shift(today,-1) : today;
  const end = shift(start,1);
  const [, , , , maghrib, isha] = times(start);
  const fajr = times(end)[0];
  const length = fajr.t - maghrib.t;
  const valid = length > 0 && Number.isFinite(length);
  const third = valid ? clock(new Date(+fajr.t - length/3)) : "غير متاح";
  const key = "night:" + start;
  const official = [maghrib,isha,fajr].every(p=>p.official);
  return `<div class="season f2">${panelArt("qiyam")}<strong>بداية الثلث الأخير</strong><small>${valid ? "حوالي " : ""}${third} • ${esc(cfg.city)}</small></div>
  <p>من مغرب <bdi>${start}</bdi> إلى فجر <bdi>${end}</bdi></p>
  ${[["المغرب",maghrib],["العشاء",isha],["الفجر",fajr]].map(([name,p])=>`<div class="item">${name} <strong>${clock(p.t)}</strong></div>`).join("")}
  <small>${official?"المواقيت من جدول الوزارة":"المواقيت تقديرية"} • ${esc(zoneLabel())}. نحسب الثلث الأخير بتقسيم المدّة بين المغرب والفجر إلى ثلاثة أجزاء متساوية.</small>
  <label class="item"><input id="nightCheck" type="checkbox" data-night="${key}" ${get(key,false)?"checked":""}>سجّلت قيام هذه الليلة</label>
  ${link("prayer","مواقيت الصلاة","clock-3")}`;
}

document.addEventListener("change",({target})=>{
 if(target.id==="nightCheck") save(target.dataset.night,target.checked);
});
