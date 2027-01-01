const PHONE="201112599998";
const WA="https://wa.me/"+PHONE;
const LOCAL="01112599998";
const CHK="السعر والمتاح يتأكدوا قبل الحجز";
const fmt=n=>n==null?"":Math.round(n).toLocaleString("en-US");
let DATA=null, view="home", current=null;
const favs=new Set(JSON.parse(localStorage.getItem("beitak_favs")||"[]"));
const saveFavs=()=>localStorage.setItem("beitak_favs",JSON.stringify([...favs]));

function planOf(ph){
  const t=(ph.payment||"").trim(); if(!t) return null;
  const m=t.match(/([\d.]+)\s*%/); const y=t.match(/(\d+)\s*سنة/);
  if(!m||!y) return null;
  const dp=parseFloat(m[1]), years=parseInt(y[1]);
  if(!isFinite(dp)||!isFinite(years)||dp<=0||dp>=100||years<=0) return null;
  return {dp, years};
}
function priceText(u){
  if(u.priceFrom==null) return "السعر يتأكد";
  if(u.priceTo&&u.priceTo!==u.priceFrom) return "من "+fmt(u.priceFrom)+" إلى "+fmt(u.priceTo)+" جنيه";
  return "يبدأ من "+fmt(u.priceFrom)+" جنيه";
}
function areaText(v){
  if(!v) return "غير معلن";
  const n=(v.match(/[\d.]+/g)||[]).map(Number).filter(x=>isFinite(x));
  if(n.length===2 && n[0]!==n[1]){
    const lo=Math.min(...n), hi=Math.max(...n);
    return `<bdi dir="ltr">${lo} - ${hi}</bdi>`;
  }
  return `<bdi dir="ltr">${n.length?n[0]:v}</bdi>`;
}
function mix(list){
  const by={}; list.forEach(p=>{(by[p.developer]=by[p.developer]||[]).push(p)});
  const keys=Object.keys(by), out=[]; let i=0;
  while(out.length<list.length){ for(const k of keys){ if(by[k][i]) out.push(by[k][i]); } i++; if(i>50) break; }
  return out;
}
function arYears(s){
  if(!s) return "غير معلن";
  const t=s.trim();
  let m=t.match(/^([\d.]+)\s*years?$/i);
  if(m){const n=parseFloat(m[1]); if(n===1) return "سنة واحدة"; if(n===0.5) return "نصف سنة"; return `${m[1]} سنوات`;}
  m=t.match(/^([\d.]+)\s*months?$/i); if(m) return `${m[1]} شهر`;
  return t;
}
function payText(p){
  if(!p) return "";
  const parts=p.split("·").map(x=>x.trim()).filter(Boolean);
  if(!parts.length) return "";
  const down=parts[0].replace(/after 1 month/i,"بعد شهر").replace(/after (\d+) months?/i,"بعد $1 شهر");
  const inst=parts.slice(1).join(" · ");
  return ` · المقدم: ${down}`+(inst?` · التقسيط: ${inst}`:"");
}
function card(p,i){
  const n=p.phases.length;
  return `<div class="card" style="--i:${i}" data-open="${p.name}">
    <div class="p-name">${p.name}</div>
    <div class="p-dev">${p.developer}</div>
    <div class="p-meta"><span class="chip">${n} مرحلة</span></div>
    ${p.from?`<div class="p-from">يبدأ من <b>${fmt(p.from)}</b> جنيه</div>`:""}
    <div class="chk">${CHK}</div>
  </div>`;
}
function calcHTML(ph, idx){
  const plan=planOf(ph); if(!plan) return "";
  const prices=ph.units.map(u=>u.priceFrom).filter(Boolean);
  const base=prices.length?Math.min(...prices):0;
  return `<div class="calc" data-calc="${idx}" data-dp="${plan.dp}" data-years="${plan.years}" data-base="${base}">
    <h3>حاسبة التقسيط — ${ph.name}</h3>
    <div class="row"><span>السعر</span><input type="range" min="${Math.round(base*0.8)}" max="${Math.round(base*1.6)}" step="1" value="${base}" data-k="price"><span class="v" data-v="price"></span></div>
    <div class="row"><span>المقدم</span><input type="range" min="1" max="40" step="1" value="${plan.dp}" data-k="dp"><span class="v" data-v="dp"></span></div>
    <div class="row"><span>السنين</span><input type="range" min="1" max="15" step="1" value="${plan.years}" data-k="years"><span class="v" data-v="years"></span></div>
    <div class="out" data-out></div>
    <div class="calc-note">حساب تقديري بأقساط متساوية، وجدول السداد الفعلي من المطور ممكن يختلف</div>
  </div>`;
}
function calcUpdate(box){
  const price=+box.querySelector('[data-k=price]').value;
  const dp=+box.querySelector('[data-k=dp]').value;
  const years=+box.querySelector('[data-k=years]').value;
  const months=years*12;
  // rounding rule: المقدم = round(السعر × النسبة) exactly to the percentage,
  // الباقي = السعر − المقدم, القسط = round(الباقي ÷ الشهور), آخر قسط = الباقي − القسط × (الشهور − 1)
  const down=Math.round(price*dp/100);
  const rem=price-down;
  const monthly=Math.round(rem/months);
  const last=rem-monthly*(months-1);
  box.querySelector('[data-v=price]').textContent=fmt(price)+" جنيه";
  box.querySelector('[data-v=dp]').textContent=dp+"%";
  box.querySelector('[data-v=years]').textContent=years+" سنة";
  box.querySelector('[data-out]').innerHTML=
    `المقدم <b>${fmt(down)}</b> جنيه (${dp}%) · الباقي <b>${fmt(rem)}</b> جنيه<br>`+
    `القسط الشهري <b>${fmt(monthly)}</b> جنيه على ${months} شهر`+
    (last!==monthly?` · آخر قسط <b>${fmt(last)}</b> جنيه`:"")+
    `<div class="rule">التقريب لأقرب جنيه: المقدم = السعر × النسبة، والباقي = السعر − المقدم، والقسط = الباقي ÷ عدد الشهور، وآخر قسط يستلم الفرق. فالمقدم + الباقي = السعر، والأقساط كلها = الباقي بالجنيه.</div>`;
}
function projectView(p){
  const rows=p.phases.map((ph,i)=>`
    <div class="phase">
      <div class="ph-name">${ph.name}</div>
      <div class="ph-meta">التسليم: ${arYears(ph.delivery)}${payText(ph.payment)}</div>
      ${ph.units.map(u=>`<div class="u">
        <div><div class="u-t">${u.type}${u.beds?" · "+u.beds+" غرف":""}</div>
        <div class="u-s"><span class="a">المساحة: ${areaText(u.area)} م²</span><span class="src">${u.source}${u.dateText?"، "+u.dateText:""}</span></div></div>
        <div class="u-p">${priceText(u)}</div>
      </div>`).join("")}
      ${calcHTML(ph,i)}
    </div>`).join("");
  return `<button class="back" data-back="1">‹ رجوع</button>
    <div class="card" style="--i:0">
      <div class="p-name">${p.name}</div>
      <div class="p-dev">${p.developer}</div>
      <div class="note"><div>${CHK}</div><div>التفاصيل والمعاينة عن طريق محسن</div></div>
      ${rows}
    </div>`;
}
function render(){
  const app=document.getElementById("app");
  if(!DATA){app.innerHTML='<div class="empty">جاري التحميل…</div>';return}
  if(current){const p=DATA.projects.find(x=>x.name===current);app.innerHTML=p?projectView(p):"";document.querySelectorAll(".calc").forEach(calcUpdate);window.scrollTo(0,0);return}
  if(view==="home"){
    const devs=[...new Set(DATA.projects.map(p=>p.developer))];
    app.innerHTML=`<section class="hero">
      <h1>بيتك القادم<span class="g">تختاره وإنت فاهم</span></h1>
      <p>أسعار البداية بمصدرها، وتتأكد قبل الحجز</p>
    </section>
    <div class="devs">${devs.map(d=>`<div class="dev"><div class="c">${d.slice(0,2)}</div><span>${d}</span></div>`).join("")}</div>
    <h2>مشروعات مختارة</h2>`
      +mix(DATA.projects).slice(0,6).map((p,i)=>card(p,i)).join("")
      +`<div style="margin-top:4px"><button class="btn ghost" data-view="projects">كل المشروعات</button></div>`;
  } else if(view==="projects"){
    app.innerHTML=`<h2>كل المشروعات (${DATA.projects.length})</h2>`+DATA.projects.map((p,i)=>card(p,i)).join("");
  } else if(view==="favs"){
    const list=DATA.projects.filter(p=>favs.has(p.name));
    app.innerHTML=`<h2>المفضلة</h2>`+(list.length?list.map((p,i)=>card(p,i)).join(""):`<div class="empty">مفيش مشروعات في المفضلة لسه.</div>`);
  } else {
    app.innerHTML=`<h2>حسابي</h2><div class="card" style="--i:0">
      <div class="p-name">محسن رمضان</div><div class="p-dev">${LOCAL}</div>
      <p class="hint" style="margin:12px 0 14px">أي سؤال عن مشروع أو سعر أو معاينة، كلمني.</p>
      <a class="btn ghost" href="tel:+${PHONE}" style="margin-inline-start:8px">اتصال</a>
    </div>`;
  }
  document.querySelectorAll(".bar button").forEach(b=>b.classList.toggle("on",b.dataset.view===view));
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-wa]").forEach(a=>a.href=WA);
document.addEventListener("input",e=>{const c=e.target.closest("[data-calc]");if(c)calcUpdate(c)});
document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open]"); if(open){current=open.dataset.open;render();return}
  if(e.target.closest("[data-back]")){current=null;render();return}
  const v=e.target.closest("[data-view]"); if(v){view=v.dataset.view;current=null;render();return}
});
fetch("data.json?v="+Date.now()).then(r=>r.json()).then(d=>{DATA=d;const m=location.search.match(/open=([^&]+)/);if(m)current=decodeURIComponent(m[1]);render()}).catch(()=>{document.getElementById("app").innerHTML='<div class="empty">مش قادر أحمّل البيانات.</div>'});
