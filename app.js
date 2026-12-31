const PHONE="201112599998";
const WA="https://wa.me/"+PHONE;
const LOCAL="01112599998";
const CHK="السعر والمتاح يتأكدوا قبل الحجز";
const fmt=n=>n==null?"":Math.round(n).toLocaleString("en-US");
let DATA=null, view="home", current=null, devFilter=null, q="";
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
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);h>>>=0}return h>>>0}
function rnd(seed,n){let x=(seed+Math.imul(n+1,0x9E3779B1))>>>0;x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967295}
function scene(p){
  const seed=hash(p.name||""),W=358,H=260;
  const sr=20, sy=34+Math.round(rnd(seed,2)*12), sx=168+Math.round(rnd(seed,1)*146);
  let widths=[];for(let i=0;i<5;i++)widths.push(38+Math.round(rnd(seed,10+i)*32));
  const gap=7,total=widths.reduce((s,w)=>s+w,0)+gap*4,scale=Math.min(1,(W-24)/total);
  widths=widths.map(w=>Math.round(w*scale));
  let x=14,bs="";
  for(let i=0;i<5;i++){
    const w=widths[i],hgt=96+Math.round(rnd(seed,20+i)*76),y=H-hgt;
    bs+=`<rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="#0D1530"/>`;
    const cw=7,ch=9,gx=6,gy=7;
    const cols=Math.max(1,Math.floor((w-8)/(cw+gx))),rows=Math.max(1,Math.floor((hgt-12)/(ch+gy)));
    const padX=Math.max(2,Math.round((w-(cols*cw+(cols-1)*gx))/2));
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const v=rnd(seed,100+i*41+r*7+c);
      if(v<0.45)continue;
      bs+=`<rect x="${x+padX+c*(cw+gx)}" y="${y+8+r*(ch+gy)}" width="${cw}" height="${ch}" fill="#FFD58A" opacity="${(0.5+v*0.5).toFixed(2)}"/>`;
    }
    x+=w+gap;
  }
  return `<div class="scene"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky${seed}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1B2450"/><stop offset=".58" stop-color="#7A4A6A"/><stop offset="1" stop-color="#E7A15C"/>
      </linearGradient>
      <radialGradient id="sun${seed}"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#sky${seed})"/>
    <circle cx="${sx}" cy="${sy}" r="${sr*2.4}" fill="url(#sun${seed})"/>
    <circle cx="${sx}" cy="${sy}" r="${sr}" fill="#FFD9A0"/>
    ${bs}
  </svg><span class="lbl">رسم توضيحي</span></div>`;
}
function norm(s){
  return (s||"").toString()
    .replace(/[\u064B-\u0652\u0670\u0640]/g,"")
    .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
    .replace(/\s+/g," ").trim().toLowerCase();
}
function matches(p,query){
  const n=norm(query); if(!n) return true;
  const hay=[p.name,p.developer,...p.phases.map(ph=>ph.name),...p.phases.flatMap(ph=>ph.units.map(u=>u.type))].join(" ");
  const h=norm(hay);
  return n.split(" ").filter(Boolean).every(w=>h.includes(w));
}
function listHTML(){
  const base=devFilter?DATA.projects.filter(p=>p.developer===devFilter):DATA.projects;
  const list=q?base.filter(p=>matches(p,q)):base;
  const shown=q?list:mix(list).slice(0,6);
  const head=q?"نتائج البحث":(devFilter||"مشروعات مختارة");
  const body=shown.length?shown.map((p,i)=>card(p,i)).join(""):(q?'<div class="empty">مفيش نتائج للبحث ده</div>':"");
  return `<h2>${head}</h2>${body}`;
}
function card(p,i){
  const n=p.phases.length;
  return `<div class="card has-scene" style="--i:${i}" data-open="${p.name}">
    ${scene(p)}
    <div class="p-name">${p.name}</div>
    <div class="p-dev">${p.developer}</div>
    <div class="p-meta"><span class="chip">${n===1?"مرحلة واحدة":n+" مرحلة"}</span></div>
    ${p.from?`<div class="p-from">يبدأ من <b>${fmt(p.from)}</b> جنيه</div>`:""}
    <div class="chk">${CHK}${/تطوير/.test(p.developer)?" · تاريخ السعر غير معلن":""}</div>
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
    <div class="search">
      <svg class="ic" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="text" inputmode="search" autocomplete="off" placeholder="دور على مشروع أو مطور أو منطقة" value="${q.replace(/"/g,"&quot;")}" aria-label="بحث">
      <button class="clr${q?" on":""}" data-clear="1" aria-label="مسح البحث">×</button>
    </div>
    <div class="devs">${devs.map(d=>`<button class="dev" data-dev="${d}" aria-pressed="${devFilter===d}"><span class="c${devFilter===d?" on":""}">${d.slice(0,2)}</span><span>${d}</span></button>`).join("")}</div>
    <div id="list">${listHTML()}</div>
    <div style="margin-top:4px"><button class="btn ghost" data-view="projects">كل المشروعات</button></div>`;
  } else if(view==="projects"){
    const list=devFilter?DATA.projects.filter(p=>p.developer===devFilter):DATA.projects;
    app.innerHTML=`<h2>كل المشروعات (${list.length})</h2>`+mix(list).map((p,i)=>card(p,i)).join("");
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
document.addEventListener("input",e=>{
  const c=e.target.closest("[data-calc]"); if(c){calcUpdate(c);return}
  if(e.target.id==="q"){q=e.target.value;const box=document.getElementById("list");if(box)box.innerHTML=listHTML();const clr=document.querySelector(".search .clr");if(clr)clr.classList.toggle("on",!!q)}
});
document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open]"); if(open){current=open.dataset.open;render();return}
  if(e.target.closest("[data-back]")){current=null;render();return}
  const v=e.target.closest("[data-view]"); if(v){view=v.dataset.view;current=null;render();return}
  if(e.target.closest("[data-clear]")){q="";const i=document.getElementById("q");if(i)i.value="";const box=document.getElementById("list");if(box)box.innerHTML=listHTML();const clr=document.querySelector(".search .clr");if(clr)clr.classList.remove("on");return}
  const d=e.target.closest("[data-dev]"); if(d){devFilter=devFilter===d.dataset.dev?null:d.dataset.dev;view="home";current=null;render();return}
});
fetch("data.json?v="+Date.now()).then(r=>r.json()).then(d=>{DATA=d;const m=location.search.match(/open=([^&]+)/);if(m)current=decodeURIComponent(m[1]);const dv=location.search.match(/dev=([^&]+)/);if(dv)devFilter=decodeURIComponent(dv[1]);const qq=location.search.match(/q=([^&]+)/);if(qq)q=decodeURIComponent(qq[1].replace(/\+/g," "));render()}).catch(()=>{document.getElementById("app").innerHTML='<div class="empty">مش قادر أحمّل البيانات.</div>'});
