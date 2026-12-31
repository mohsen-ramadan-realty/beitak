const PHONE="201112599998";
const WA="https://wa.me/"+PHONE;
const LOCAL="01112599998";
const fmt=n=>n==null?"":n.toLocaleString("en-US");
let DATA=null, view="home", current=null;
const favs=new Set(JSON.parse(localStorage.getItem("beitak_favs")||"[]"));
const saveFavs=()=>localStorage.setItem("beitak_favs",JSON.stringify([...favs]));

function priceText(u){
  if(u.priceFrom==null) return "السعر يتأكد";
  if(u.priceTo&&u.priceTo!==u.priceFrom) return "من "+fmt(u.priceFrom)+" إلى "+fmt(u.priceTo)+" جنيه";
  return "يبدأ من "+fmt(u.priceFrom)+" جنيه";
}
function dateLine(u){
  if(u.dateText) return u.dateText;
  if(u.date) return "السعر بتاريخ "+u.date.split("-").reverse().join("-");
  return "";
}
function projectCard(p){
  const ph=p.phases.length, un=p.phases.reduce((a,x)=>a+x.units.length,0);
  return `<div class="card" data-open="${p.name}">
    <div class="p-name">${p.name}</div>
    <div class="p-dev">${p.developer}</div>
    <div class="p-meta"><span class="chip">${ph} مرحلة</span></div>
    ${p.from?`<div class="p-from">يبدأ من <b>${fmt(p.from)}</b> جنيه</div>`:""}
    <div class="u-s" style="margin-top:8px">${CHK}</div>
  </div>`;
}
function projectView(p){
  const rows=p.phases.map(ph=>`
    <div class="phase">
      <div class="ph-name">${ph.name}</div>
      <div class="ph-meta">التسليم: ${ph.delivery||"غير معلن"}${ph.payment?" · السداد: "+ph.payment:""}</div>
      ${ph.units.map(u=>`<div class="u">
        <div class="u-l">
          <div class="u-t">${u.type}${u.beds?" · "+u.beds+" غرف":""}</div>
          <div class="u-s">المساحة: ${u.area||"غير معلن"} · ${u.source}${u.dateText?"، "+u.dateText:""}</div>
        </div>
        <div class="u-p">${priceText(u)}</div>
      </div>`).join("")}
    </div>`).join("");
  return `<button class="back" data-back="1">‹ رجوع</button>
    <div class="card">
      <div class="p-name">${p.name}</div>
      <div class="p-dev">${p.developer}</div>
      <div class="note">الأسعار والمساحات منشورة زي ما المطور كتبها. أي رقم بيتأكد قبل الحجز، وكل التفاصيل عن طريق محسن.</div>
      ${rows}
      <div style="margin-top:14px"><a class="btn" href="${WA}" target="_blank" rel="noopener">اسأل محسن على واتساب</a></div>
    </div>`;
}
function render(){
  const app=document.getElementById("app");
  if(!DATA){app.innerHTML='<div class="empty">جاري التحميل…</div>';return}
  if(current){const p=DATA.projects.find(x=>x.name===current);app.innerHTML=p?projectView(p):"";window.scrollTo(0,0);return}
  if(view==="home"){
    app.innerHTML=`<h2>مشروعات مختارة</h2><p class="hint">9 مشروعات من تطوير مصر ومدينة مصر. الأرقام من ملفات المطورين نفسها.</p>`
      +DATA.projects.slice(0,4).map(projectCard).join("")
      +`<div style="margin-top:6px"><button class="btn ghost" data-view="projects">كل المشروعات</button></div>`;
  } else if(view==="projects"){
    app.innerHTML=`<h2>كل المشروعات (${DATA.projects.length})</h2>`+DATA.projects.map(projectCard).join("");
  } else if(view==="favs"){
    const list=DATA.projects.filter(p=>favs.has(p.name));
    app.innerHTML=`<h2>المفضلة</h2>`+(list.length?list.map(projectCard).join(""):`<div class="empty">مفيش مشروعات في المفضلة لسه.<br>افتح أي مشروع واضغط «أضف للمفضلة».</div>`);
  } else {
    app.innerHTML=`<h2>حسابي</h2>
      <div class="card">
        <div class="p-name">محسن رمضان</div>
        <div class="p-dev">${LOCAL}</div>
        <p class="hint" style="margin:12px 0 14px">أي سؤال عن مشروع أو سعر أو معاينة، كلمني على واتساب أو على الرقم ده.</p>
        <a class="btn" href="${WA}" target="_blank" rel="noopener">واتساب</a>
        <a class="btn ghost" href="tel:+${PHONE}" style="margin-inline-start:8px">اتصال</a>
      </div>
      <p class="hint">كل الأرقام المعروضة مصدرها ملفات المطورين، ومكتوب مع كل سعر مصدره وتاريخه. الأرقام غير المعلنة مكتوب عليها «غير معلن» ومش مخترعة.</p>`;
  }
  document.querySelectorAll(".bar button").forEach(b=>b.classList.toggle("on",b.dataset.view===view));
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-wa]").forEach(a=>a.href=WA);
document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open]"); if(open){current=open.dataset.open;render();return}
  const back=e.target.closest("[data-back]"); if(back){current=null;render();return}
  const v=e.target.closest("[data-view]"); if(v){view=v.dataset.view;current=null;render();return}
});
fetch("data.json?v="+Date.now()).then(r=>r.json()).then(d=>{DATA=d;const m=location.search.match(/open=([^&]+)/);if(m){current=decodeURIComponent(m[1])}render()}).catch(()=>{document.getElementById("app").innerHTML='<div class="empty">مش قادر أحمّل البيانات.</div>'});
