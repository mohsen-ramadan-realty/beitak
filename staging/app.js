function monoOf(n){var w=String(n||"").replace(/[^A-Za-z\u0600-\u06FF ]/g," ").trim().split(/\s+/).filter(Boolean);return (((w[0]||"")[0]||"")+((w[1]||"")[0]||"")).toUpperCase()}
function phInner(p){var mark=p.logo?'<img class="ph-logo" src="'+p.logo+'" alt="'+(p.developer||"")+'">':'<span class="ph-mono">'+monoOf(p.developer)+'</span>';return '<div class="ph-in">'+mark+'<div class="ph-nm">'+p.name+'</div><div class="ph-dv">'+(p.developer||"")+'</div></div>'}
function phScene(p){return '<div class="scene ph-scene">'+phInner(p)+'</div>'}
/* PREVIEW_ONE33: local build only, shows the staged ONE33 record. Do not push. */
const PHONE="201112599998";
const WA="https://wa.me/"+PHONE;
const LOCAL="01112599998";
const CHK="الأسعار والمتاح بيتأكدوا قبل الحجز";
const PHOTO_META={
 "AV Rivers":{broker:1},"Bloomfields":{broker:1},"D-Bay":{broker:1},"Fouka Bay":{broker:1},"Scenes":{broker:1},
 "SARAI":{broker:1},"TAJ CITY":{broker:1},"TALALA":{broker:1},"THE BUTTERFLY":{broker:1},
 "Keeva":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"Summer":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "The Mornings":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"The Ridge":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "YOUD":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"Alaire":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "At East":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"El Patio Jade":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "El Patio Riva":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"El Patio Oro":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "El Patio Hills":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"El Patio Town":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "La Vista City":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"Hilton Tower":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "Ronza Tower":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},"Carnelia":{src:"الموقع الرسمي للمطور",date:"31 ديسمبر 2026"},
 "ONE33":{src:"الموقع الرسمي للمطور",date:"2 يناير 2027"}};
const ARM={"يناير":0,"فبراير":1,"مارس":2,"أبريل":3,"مايو":4,"يونيو":5,"يوليو":6,"أغسطس":7,"سبتمبر":8,"أكتوبر":9,"نوفمبر":10,"ديسمبر":11};
function parseArDate(t){
  if(!t) return null;
  const s=String(t);
  let m=s.match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
  if(m) return new Date(+m[3],+m[2]-1,+m[1]);
  m=s.match(/(\d{1,2})\s+([\u0600-\u06FF]+)\s+(\d{4})/);
  if(m&&ARM[m[2]]!=null) return new Date(+m[3],ARM[m[2]],+m[1]);
  return null;
}
function daysOld(t){const d=parseArDate(t);if(!d) return null;return Math.floor((Date.now()-d.getTime())/86400000);}
function staleTag(t){const n=daysOld(t);return (n!=null&&n>30)?`<span class="stale">عدّى على السعر أكتر من 30 يوم</span>`:"";}

const SB="https://zjkxrbrzvyolsfyvfzhr.supabase.co";
const SB_KEY="sb_publishable_gzvpl00k7iu0h9NM5idZog_s9Zgyn3A";
const SBH={apikey:SB_KEY,Authorization:"Bearer "+SB_KEY,"Content-Type":"application/json"};
function sbGet(path){return fetch(SB+"/rest/v1/"+path,{headers:SBH}).then(r=>{if(!r.ok)throw new Error("sb "+r.status);return r.json()})}
function sbLead(row){return fetch(SB+"/rest/v1/leads",{method:"POST",headers:Object.assign({Prefer:"return=minimal"},SBH),body:JSON.stringify(row),keepalive:true})}
function sbProjects(){
  const q="/projects?select=id,name,name_ar,price_from,about,features,services,photos,master_plan_url,lat,lng,sort_order,developer:developers(name,logo_url),area:areas(name),payment_plans(*),units(*)&or=(is_published.eq.true,id.eq.515)&order=sort_order.asc";
  const dq="/developers?select=name,logo_url,sort_order&order=sort_order.asc";
  if(true){return fetch('preview.json').then(r=>r.json()).then(j=>{const data=mapSB(j.rows);data.devs=(j.devs||[]).map(d=>({name:d.name,logo:d.logo_url||""}));return data})}
  return Promise.all([sbGet(q),sbGet(dq)]).then(([rows,devs])=>{
    const data=mapSB(rows);
    data.devs=(devs||[]).map(d=>({name:d.name,logo:d.logo_url||""}));
    return data;
  });
}
function mapSB(rows){
  return {projects:rows.map(r=>{
    const plans=(r.payment_plans||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
    const units=(r.units||[]).slice().sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
    const names=[];plans.forEach(x=>{if(!names.includes(x.phase_name))names.push(x.phase_name)});units.forEach(x=>{if(!names.includes(x.phase_name))names.push(x.phase_name)});
    const phases=names.map(n=>{
      const pl=plans.find(x=>x.phase_name===n)||{};
      return {name:n,delivery:pl.delivery||"",deliverySrc:pl.delivery_source||"",payment:pl.plan_raw||"",paymentAr:pl.plan_text_ar||"",paymentSrc:pl.source||"",
        units:units.filter(u=>u.phase_name===n).map(u=>({type:u.type,beds:u.beds==null?"":u.beds,area:u.area||"",priceFrom:u.price_from==null?null:Number(u.price_from),priceTo:u.price_to==null?null:Number(u.price_to),priceKind:u.price_kind||"",source:u.source||"",dateText:u.date_text||""}))};
    });
    return {id:r.id,name:r.name,nameAr:r.name_ar||undefined,developer:(r.developer&&r.developer.name)||"",logo:(r.developer&&r.developer.logo_url)||undefined,
      region:(r.area&&r.area.name)||"",photoMeta:PHOTO_META[r.name]||{},from:r.price_from==null?null:Number(r.price_from),lat:r.lat,lng:r.lng,photos:(PHOTO_META[r.name]&&PHOTO_META[r.name].broker)?[]:(r.photos||[]),features:r.features||[],services:r.services||[],
      about:r.about||"",masterPlan:r.master_plan_url||undefined,phases};
  })};
}
const AR_M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function fmtDate(s){if(!s)return "";const m=String(s).match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);if(!m)return s;const d=+m[1],mo=+m[2],y=+m[3];return (mo>=1&&mo<=12)?d+" "+AR_M[mo-1]+" "+y:s}
function dateTxt(u){const t=(u&&u.dateText)||"";return /غير معلن|لسه|غير متاح/.test(t)?"":fmtDate(t)}
const srcLine=u=>u?(u.source+(dateTxt(u)?"، "+dateTxt(u):"")):"";
const fmt=n=>n==null?"":Math.round(n).toLocaleString("en-US");
let DATA=null, view="home", current=null, devFilter=null, q="";
let ptab="projects", F={region:null,dev:null,type:null,beds:null,price:null}, showMap=false;
const PRICE_BUCKETS=[{k:"a",t:"أقل من 5 مليون",min:0,max:5000000},{k:"b",t:"5 – 10 مليون",min:5000000,max:10000000},{k:"c",t:"10 – 20 مليون",min:10000000,max:20000000},{k:"d",t:"أكثر من 20 مليون",min:20000000,max:Infinity}];
const favs=new Set(JSON.parse(localStorage.getItem("beitak_favs")||"[]"));
const saveFavs=()=>localStorage.setItem("beitak_favs",JSON.stringify([...favs]));

function planOf(ph){
  const t=(ph.payment||"").trim(); if(!t) return null;
  const m=t.match(/([\d.]+)\s*%/); const y=t.match(/(\d+)\s*سنة|(\d+)\s*سنوات/);
  if(!m||!y) return null;
  const dp=parseFloat(m[1]), years=parseInt(y[1]||y[2],10);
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
  const mo=(n)=>{const k=parseInt(n,10);return k===1?"شهر":k===2?"شهرين":k<=10?k+" شهور":k+" شهر"};
  const down=parts[0].replace(/after (\d+) months?/i,(m,n)=>"بعد "+mo(n)).replace(/after 1 month/i,"بعد شهر");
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
  const hay=[p.name,p.nameAr||'',p.developer,...p.phases.map(ph=>ph.name),...p.phases.flatMap(ph=>ph.units.map(u=>u.type))].join(" ");
  const h=norm(hay);
  return n.split(" ").filter(Boolean).every(w=>h.includes(w));
}
function listHTML(){
  const base=devFilter?DATA.projects.filter(p=>p.developer===devFilter):DATA.projects;
  const list=q?base.filter(p=>matches(p,q)):base;
  const shown=q?list:mix(list).slice(0,6);
  const head=q?"نتائج البحث":(devFilter||"مشروعات مختارة");
  const body=shown.length?shown.map((p,i)=>card(p,i)).join(""):(q?'<div class="empty">مفيش نتائج للبحث ده</div>':(devFilter?'<div class="empty">مشروعات المطور ده لسه مش منزّلة. اسأل محسن على المتاح.</div>':""));
  return `<h2>${head}</h2>${body}`;
}
function paySummary(p){
  const plans=p.phases.map(ph=>planOf(ph)).filter(Boolean);
  if(!plans.length) return "";
  const dp=Math.min(...plans.map(x=>x.dp)), yrs=Math.max(...plans.map(x=>x.years));
  return `<div class="p-pay">المقدم من ${dp}% · تقسيط حتى ${yrs} سنة</div>`;
}
const TYPE_AR={apartment:"شقة",duplex:"دوبلكس",twinhouse:"توين هاوس",townhouse:"تاون هاوس",villa:"فيلا",chalet:"شاليه",serviceapartment:"شقة فندقية",administrative:"إداري",adminstrative:"إداري",retail:"تجاري",commercial:"تجاري",hotelunit:"وحدة فندقية",hotelroom:"غرفة فندقية",standalone:"فيلا مستقلة",standalonvilla:"فيلا مستقلة",loft:"لوفت",monolith:"مونوليث",shifter:"شيفتر",stork:"ستورك",spire:"سباير",twinhousevilla:"توين هاوس"};
function typeLabel(t){
  const raw=(t||"").trim(); if(!raw) return "";
  if(/[\u0600-\u06FF]/.test(raw)) return raw;
  const k=raw.replace(/[\s\-_]+/g,"").toLowerCase();
  return TYPE_AR[k]||"";
}
function unitTypes(p){
  return [...new Set(p.phases.flatMap(ph=>ph.units.map(u=>typeLabel(u.type))))].filter(Boolean);
}
function allUnits(){
  const out=[];
  DATA.projects.forEach(p=>p.phases.forEach(ph=>ph.units.forEach(u=>out.push({p,ph,u}))));
  return out;
}
function projPass(p){
  if(q&&!matches(p,q)) return false;
  if(F.dev&&p.developer!==F.dev) return false;
  if(F.type&&!unitTypes(p).includes(F.type)) return false;
  if(F.beds&&!p.phases.some(ph=>ph.units.some(u=>String(u.beds)===String(F.beds)))) return false;
  if(F.price){const b=PRICE_BUCKETS.find(x=>x.k===F.price); if(b&&!(p.from>=b.min&&p.from<b.max)) return false}
  if(F.region&&(p.region||"")!==F.region) return false;
  return true;
}
function unitPass(x){
  const {p,ph,u}=x;
  if(q&&!matches(p,q)) return false;
  if(F.dev&&p.developer!==F.dev) return false;
  if(F.type&&u.type!==F.type) return false;
  if(F.beds&&String(u.beds)!==String(F.beds)) return false;
  if(F.price){const b=PRICE_BUCKETS.find(y=>y.k===F.price); if(b&&!(u.priceFrom>=b.min&&u.priceFrom<b.max)) return false}
  if(F.region&&(p.region||"")!==F.region) return false;
  return true;
}
function sel(name,label,opts,val){
  return `<label class="f"><span>${label}</span><select data-f="${name}"><option value="">الكل</option>${opts.map(o=>`<option value="${o.v}"${val===o.v?" selected":""}>${o.t}</option>`).join("")}</select></label>`;
}
function projectsListHTML(){
  const ps=DATA.projects.filter(projPass);
  if(ptab==="projects"){
    return `<div class="count">عدد النتائج: ${ps.length}</div>`+(ps.length?ps.map((p,i)=>card(p,i)).join(""):`<div class="empty">مفيش نتائج للفلاتر دي</div>`);
  }
  const us=allUnits().filter(unitPass);
  return `<div class="count">عدد النتائج: ${us.length}</div>`+(us.length?us.map(x=>`<div class="urow" data-open="${x.p.name}">
      <div><div class="u-t">${typeLabel(x.u.type)}${x.u.beds?" · "+x.u.beds+" غرف":""}</div>
      <div class="u-s"><span class="a">${x.p.name}${x.ph.name!==x.p.name?" · "+x.ph.name:""}</span><span class="src">${srcLine(x.u)}</span></div></div>
      <div class="u-p">${priceText(x.u)}</div></div>`).join(""):`<div class="empty">مفيش نتائج للفلاتر دي</div>`);
}

function card(p,i){
  const n=p.phases.length, types=unitTypes(p).slice(0,3);
  const us=p.phases.flatMap(ph=>ph.units).filter(u=>u.priceFrom);
  const cheap=us.length?us.reduce((x,y)=>x.priceFrom<=y.priceFrom?x:y):null;
  return `<div class="card has-scene" style="--i:${i}" data-open="${p.name}">
    ${(p.photos&&p.photos.length)?`<div class="scene"><img class="ph" src="${p.photos[0]}" alt="${p.name}" loading="lazy"></div>`:phScene(p)}
    <div class="c-top">
      <div>
        <div class="p-name">${p.name}</div>
        <div class="p-dev">${p.logo?`<img class="dl" src="${p.logo}" alt="${p.developer}">`:""}${p.developer}</div>
        <div class="p-reg">${p.region||""}</div>
      </div>
      <div class="acts">
        <button class="ico${favs.has(p.name)?" on":""}" data-fav="${p.name}" aria-label="أضف للمفضلة" aria-pressed="${favs.has(p.name)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="${favs.has(p.name)?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 8.6a5 5 0 0 0-8.8-2.4A5 5 0 0 0 3.2 8.6c0 5 8.8 11 8.8 11s8.8-6 8.8-11z"/></svg></button>
        <button class="ico" data-share="${p.name}" aria-label="شارك المشروع"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6 15.4 6.4M8.6 13.4l6.8 4.2"/></svg></button>
      </div>
    </div>
    ${(n||types.length)?`<div class="p-meta">${n?`<span class="chip">${n===1?"مرحلة واحدة":n+" مرحلة"}</span>`:""}${types.map(t=>`<span class="chip t">${typeLabel(t)}</span>`).join("")}</div>`:""}
    ${paySummary(p)}
    ${(p.from||cheap)?`<div class="p-from">يبدأ من <b>${fmt(p.from||cheap.priceFrom)}</b> جنيه</div>`:`<div class="p-from na">السعر غير معلن</div>`}
    ${cheap?`<div class="p-src">${srcLine(cheap)} ${staleTag(cheap.dateText)}</div>`:`<div class="p-src">المصدر والتاريخ غير معلنين</div>`}
    <div class="chk">${CHK}</div>
    <div class="card-cta">
      <a class="mini" href="tel:+${PHONE}" data-stop="1">اتصال</a>
      <a class="mini g" href="${WA}" data-stop="1">واتساب</a>
    </div>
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
function minUnit(p){const a=p.phases.flatMap(ph=>ph.units).map(u=>u.priceFrom).filter(Boolean);return a.length?Math.min(...a):null}
function srcOf(p){
  const u=p.phases.flatMap(ph=>ph.units).find(x=>x.source);
  return srcLine(u);
}
function waProj(name){
  return "https://wa.me/"+PHONE+"?text="+encodeURIComponent("أهلاً محسن، مهتم بمشروع "+name+" وعايز أعرف التفاصيل");
}
const HEART=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 8.6a5 5 0 0 0-8.8-2.4A5 5 0 0 0 3.2 8.6c0 5 8.8 11 8.8 11s8.8-6 8.8-11z"/></svg>`;
const SHAREIC=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6 15.4 6.4M8.6 13.4l6.8 4.2"/></svg>`;
function galleryHTML(p){
  const photos=(p.photos||[]);
  const acts=`<div class="g-acts">
    <button class="ico${favs.has(p.name)?" on":""}" data-fav="${p.name}" aria-label="أضف للمفضلة" aria-pressed="${favs.has(p.name)}">${HEART}</button>
    <button class="ico" data-share="${p.name}" aria-label="شارك المشروع">${SHAREIC}</button></div>`;
  if(!photos.length) return `<div class="gwrap noimg">${acts}${phInner(p)}</div>`;
  const slides=photos.map((src,i)=>`<div class="gx"><img src="${src}" alt="${p.name}" loading="${i?"lazy":"eager"}"></div>`).join("");
  const meta=p.photoMeta||{};
  const credit=meta.src?`<div class="imgsrc">الصور: ${meta.src}${meta.date?" · "+meta.date:""}</div>`:"";
  return `<div class="gwrap">${acts}<div class="galx" id="galx">${slides}</div>
    ${photos.length>1?`<div class="gcount" id="gcount" style="direction:ltr">1 / ${photos.length}</div>`:""}</div>${credit}`;
}
function featBlock(p){
  const f=(p.features||[]), s=(p.services||[]);
  if(!f.length&&!s.length) return "";
  const part=(t,arr)=>arr.length?`<div class="sec"><h3>${t}</h3><div class="feat">${arr.map(x=>`<span class="chip t">${x}</span>`).join("")}</div></div>`:"";
  return part("المميزات",f)+part("الخدمات",s);
}
function mapSlug(n){return n.toLowerCase().replace(/ /g,"-").replace(/\./g,"")}
function projMap(p){
  if(!p.lat||!p.lng) return "";
  const src="../img/map-"+mapSlug(p.name)+".jpg";
  return `<div class="sec"><h3>الموقع على الخريطة</h3>
    <div class="pmap"><img src="${src}" alt="موقع ${p.name} على الخريطة" loading="lazy"></div>
    <div class="mapnote">دبوس ${p.name} على الخريطة · الإحداثيات ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)} · خريطة الشارع المفتوح © مساهمو OpenStreetMap</div></div>`;
}
function placeBlock(p){
  const map=p.mapEmbed, plan=p.masterPlan;
  if(!map&&!plan) return "";
  const tile=(t,src,alt)=>`<div class="ph-tile"><div class="pt-t">${t}</div><img src="${src}" alt="${alt}"></div>`;
  if(plan&&!map) return `<div class="sec"><h3>المخطط العام من المطور</h3>${tile("مخطط "+p.name+" كما نشره "+p.developer,plan,"المخطط العام لـ "+p.name)}</div>`;
  if(map&&!plan) return `<div class="sec"><h3>الموقع</h3>${tile("الخريطة",map,"خريطة "+p.name)}</div>`;
  return `<div class="duo">${tile("الخريطة",map,"خريطة "+p.name)}${tile("المخطط العام من المطور",plan,"المخطط العام لـ "+p.name)}</div>`;
}
const DEV_MARKS={"Khaled Sabry Holding":"خ ص","Al Mirage Developments (مجموعة سليم)":"م ج","Al Ahly Sabbour Developments":"أص","La Vista Developments":"LV"};
function devList(){
  const fromTable=(DATA.devs||[]).map(x=>x.name);
  const fromProjects=[...new Set(DATA.projects.map(p=>p.developer))];
  const out=[];fromTable.concat(fromProjects).forEach(n=>{if(n&&!out.includes(n))out.push(n)});
  return out;
}
function markWide(){document.querySelectorAll('.devc .c img').forEach(im=>{try{if(im.naturalWidth/Math.max(1,im.naturalHeight)>=1.3)im.parentNode.classList.add('wide')}catch(e){}})}
document.addEventListener('load',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.parentNode&&t.parentNode.classList&&t.parentNode.classList.contains('c'))markWide()},true);
function devCircle(d){
  const rec=(DATA.devs||[]).find(x=>x.name===d);
  const withLogo=(rec&&rec.logo)?{logo:rec.logo}:DATA.projects.find(p=>p.developer===d&&p.logo);
  const mono=DEV_MARKS[d]||d.replace(/[^\p{L}\s]/gu," ").trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
  return `<button class="devc${F.dev===d?" on":""}" data-fdev="${d}" aria-pressed="${F.dev===d}"><span class="c">${withLogo?`<img src="${withLogo.logo}" alt="${d}">`:mono}</span><span class="nm">${d}</span></button>`;
}
setTimeout(markWide,600);setTimeout(markWide,1500);
const AREAMAPS={
  cairo:{label:"القاهرة الكبرى",img:"../img/areamap-cairo.jpg",w:800,h:411,west:30.9,east:31.8,north:30.3,south:29.9},
  coast:{label:"الساحل الشمالي",img:"../img/areamap-coast.jpg",w:800,h:240,west:27.82,east:28.52,north:31.17,south:30.99}
};
function mercY(lat){const r=lat*Math.PI/180;return Math.log(Math.tan(Math.PI/4+r/2));}
function mapHTML(){
  const list=DATA.projects.filter(projPass).filter(p=>p.lat&&p.lng);
  if(!list.length) return `<div class="card" style="--i:0"><div class="empty">مفيش مشروعات على الخريطة في الفلتر ده.</div></div>`;
  const pins=[]; let n=0;
  const blocks=["cairo","coast"].map(k=>{
    const a=AREAMAPS[k];
    const items=list.filter(p=>(p.lng>30.5)===(k==="cairo"));
    if(!items.length) return "";
    const W=a.w,H=a.h;
    const raw=items.map(p=>{
      const mx=(p.lng-a.west)/(a.east-a.west);
      const my=(mercY(a.north)-mercY(p.lat))/(mercY(a.north)-mercY(a.south));
      return {p,x:mx*W,y:my*H};
    });
    const placed=[];
    raw.forEach(o=>{
      let x=o.x,y=o.y,t=0;
      while(placed.some(q=>Math.hypot(q.x-x,q.y-y)<60)&&t<140){
        const ang=t*2.399,r=12+Math.floor(t/6)*11;
        x=Math.min(Math.max(o.x+Math.cos(ang)*r,38),W-38);
        y=Math.min(Math.max(o.y+Math.sin(ang)*r,26),H-26);
        t++;
      }
      placed.push({x,y});
    });
    const lines=raw.map((o,i)=>{
      const m=placed[i];
      if(Math.hypot(m.x-o.x,m.y-o.y)<2) return "";
      return `<line x1="${o.x.toFixed(1)}" y1="${o.y.toFixed(1)}" x2="${m.x.toFixed(1)}" y2="${m.y.toFixed(1)}"></line>`;
    }).join("");
    const btns=raw.map((o,i)=>{
      n++; pins.push({p:o.p,n});
      return `<button class="pin" style="left:${(placed[i].x/W*100).toFixed(2)}%;top:${(placed[i].y/H*100).toFixed(2)}%" data-open="${o.p.name}" aria-label="${n}. ${o.p.name}"><span class="dot">${n}</span></button>`;
    }).join("");
    return `<div class="mapblock"><div class="areamap" style="aspect-ratio:${W} / ${H}">
      <img src="${a.img}" alt="خريطة ${a.label}" loading="lazy">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>
      ${btns}</div><div class="maptag">${a.label}</div></div>`;
  }).join("");
  return `<div class="mapcard">${blocks}
    <div class="mapchips">${pins.map(o=>`<button class="mchip" data-open="${o.p.name}"><b>${o.n}</b> ${o.p.name}</button>`).join("")}</div>
    <div class="mapnote">الدبوس على إحداثيات كل مشروع على خريطة الشارع المفتوح © مساهمو OpenStreetMap${F.region?" · "+F.region:""}</div>
  </div>`;
}
function projectView(p){
  const n=p.phases.length, types=unitTypes(p), src=srcOf(p);
  const rows=p.phases.map((ph,i)=>`
    <div class="phase">
      <div class="ph-name">${ph.name}</div>
      <div class="ph-meta">${ph.delivery?"التسليم: "+arYears(ph.delivery):""}${ph.deliverySrc?`<span class="src"> · ${ph.deliverySrc}</span>`:""}${ph.paymentAr?" · "+ph.paymentAr:payText(ph.payment)}${ph.paymentSrc?`<span class="src"> · ${ph.paymentSrc}</span>`:""}</div>
      ${ph.units.map(u=>`<div class="u">
        <div><div class="u-t">${typeLabel(u.type)}${u.beds?" · "+u.beds+" غرف":""}</div>
        <div class="u-s">${u.area?`<span class="a">المساحة: ${areaText(u.area)} م²</span>`:""}<span class="src">${srcLine(u)}</span></div></div>
        <div class="u-p">${priceText(u)}</div>
      </div>`).join("")}
      ${calcHTML(ph,i)}
    </div>`).join("");
  const similar=DATA.projects.filter(x=>x.developer===p.developer&&x.name!==p.name).slice(0,2);
  return `<button class="back" data-back="1">‹ رجوع</button>
    <div class="card" style="--i:0">
      <div class="p-name">${p.name}</div>
      ${p.nameAr?`<div class="p-ar">${p.nameAr}</div>`:""}
      <div class="p-reg">${p.region||""}</div>
      <div class="p-dev">${p.logo?`<img class="dl" src="${p.logo}" alt="${p.developer}">`:""}${p.developer}</div>
      ${(p.from||minUnit(p))?`<div class="p-from">يبدأ من <b>${fmt(p.from||minUnit(p))}</b> جنيه</div>`:`<div class="p-from na">السعر غير معلن</div>`}
      ${src?`<div class="p-src">${src} ${staleTag((p.phases.flatMap(ph=>ph.units).find(x=>x.source)||{}).dateText)}</div>`:`<div class="p-src">المصدر والتاريخ غير معلنين</div>`}
      ${galleryHTML(p)}
      ${p.about?`<div class="sec"><h3>عن المشروع</h3><div class="about">${p.about.split("\n").map(t=>`<p>${t}</p>`).join("")}</div></div>`:""}
      <div class="sec"><h3>نبذة عن المشروع</h3>
        <div class="note">
          <div>المطور: ${p.developer}</div>
          ${n?`<div>${n===1?"مرحلة واحدة":n+" مراحل"}${types.length?" · أنواع الوحدات: "+types.join(" · "):""}</div>`:""}
        </div>
      </div>
      ${featBlock(p)}
      ${projMap(p)}
      ${placeBlock(p)}
      ${rows}
    </div>
    ${similar.length?`<div class="sec"><h3>مشروعات مشابهة من ${p.developer}</h3></div>${similar.map((x,i)=>card(x,i)).join("")}`:""}
    <div class="card lead" style="--i:1">
      <h3>مهتم بالمشروع؟</h3>
      <div class="miss" style="margin-bottom:10px">اكتب اسمك ورقمك، ومحسن يكلمك على ${p.name}.</div>
      <input id="ln" type="text" autocomplete="name" placeholder="الاسم">
      <input id="lp" type="tel" inputmode="tel" autocomplete="tel" placeholder="رقم الموبايل">
      <button class="btn gold" data-lead="${p.name}">أنا مهتم</button>
      <div class="lnote" data-lnote></div>
    </div>
    <div class="pbar three">
      <a href="tel:+${PHONE}">اتصال</a>
      <a class="g" href="${waProj(p.name)}">واتساب</a>
      <button class="i" data-lead-scroll="1">مهتم</button>
    </div>`;
}
function render(){
  const app=document.getElementById("app");
  if(!DATA){app.innerHTML='<div class="empty">جاري التحميل…</div>';return}
  document.body.classList.remove("proj");
  if(current){document.body.classList.add("proj");const p=DATA.projects.find(x=>x.name===current);app.innerHTML=p?projectView(p):"";document.querySelectorAll(".calc").forEach(calcUpdate);
    const gx=document.getElementById("galx"), gc=document.getElementById("gcount");
    if(gx&&gc) gx.addEventListener("scroll",()=>{gc.textContent=(Math.round(gx.scrollLeft/gx.clientWidth)+1)+" / "+gx.children.length},{passive:true});window.scrollTo(0,0);return}
  if(view==="home"){
    const devs=devList();
    app.innerHTML=`<section class="hero">
      <h1>بيتك القادم<span class="g">تختاره وإنت فاهم</span></h1>
      <p>أسعار البداية بمصدرها، وتتأكد قبل الحجز</p>
    </section>
    <div class="search">
      <svg class="ic" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="text" inputmode="search" autocomplete="off" placeholder="دور على مشروع أو مطور أو منطقة" value="${q.replace(/"/g,"&quot;")}" aria-label="بحث">
      <button class="clr${q?" on":""}" data-clear="1" aria-label="مسح البحث">×</button>
    </div>
    <div class="devs">${devs.map(devCircle).join("")}</div>
    <div id="list">${listHTML()}</div>
    <div style="margin-top:4px"><button class="btn ghost" data-view="projects">كل المشروعات</button></div>`;
  } else if(view==="projects"){
    const devs=devList();
    const types=[...new Set(DATA.projects.flatMap(p=>unitTypes(p)))].sort();
    const beds=[...new Set(DATA.projects.flatMap(p=>p.phases.flatMap(ph=>ph.units.map(u=>u.beds))).filter(Boolean))].sort((x,y)=>x-y);
    const regions=[...new Set(DATA.projects.map(p=>p.region).filter(Boolean))];
    const recent=DATA.projects.filter(p=>p.phases.some(ph=>ph.units.some(u=>u.dateText&&u.dateText!=="تاريخ السعر غير معلن")));
    app.innerHTML=`
      <h2 class="scr-t">المشروعات</h2>
      <div class="search">
        <svg class="ic" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="pq" type="text" inputmode="search" autocomplete="off" placeholder="دور على مشروع أو مطور" value="${q.replace(/"/g,"&quot;")}" aria-label="بحث في المشروعات">
        <button class="clr${q?" on":""}" data-pclear="1" aria-label="مسح البحث">×</button>
      </div>
      <div class="devs">${devs.map(devCircle).join("")}</div>
      <div class="offers-h"><h2>إطلاقات وعروض</h2><button class="lnk" data-offers-all="1">عرض الكل</button></div>
      <div class="offers">${recent.map(p=>`<button class="offer" data-open="${p.name}">
          <div class="o-n">${p.name}</div>
          <div class="o-d">متاح حديثاً${(()=>{const u=p.phases.flatMap(ph=>ph.units).find(x=>dateTxt(x));return u?" · "+dateTxt(u):""})()}</div>
          <div class="o-p">${p.from?"من "+fmt(p.from)+" جنيه":""}</div></button>`).join("")}</div>
      <div class="tabs">
        <button class="tab${ptab==="projects"?" on":""}" data-tab="projects">المشروعات</button>
        <button class="tab${ptab==="units"?" on":""}" data-tab="units">الوحدات</button>
      </div>
      <div class="filters">
        ${sel("region","المنطقة",regions.map(r=>({v:r,t:r})),F.region)}
        ${sel("dev","المطور",devs.map(d=>({v:d,t:d})),F.dev)}
        ${sel("type","النوع",types.map(t=>({v:t,t})),F.type)}
        ${sel("beds","الغرف",beds.map(b=>({v:String(b),t:String(b)})),F.beds)}
        ${sel("price","السعر",PRICE_BUCKETS.map(b=>({v:b.k,t:b.t})),F.price)}
      </div>
      ${showMap?mapHTML():""}
      <button class="mapbtn${showMap?" on":""}" data-map="1"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/></svg> ${showMap?"اقفل الخريطة":"عرض الخريطة"}</button>
      <div id="plist">${projectsListHTML()}</div>`;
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
  fitDevs();
  window.scrollTo(0,0);
}
function fitDevs(){
  const d=document.querySelector(".devs"); if(!d) return;
  d.classList.toggle("center", d.scrollWidth<=d.clientWidth+1);
}
addEventListener("resize",fitDevs);
document.addEventListener("input",e=>{
  if(e.target.id!=="pq") return;
  q=e.target.value;
  const box=document.getElementById("plist"); if(box) box.innerHTML=projectsListHTML();
  const clr=document.querySelector(".search .clr"); if(clr) clr.classList.toggle("on",!!q);
});
document.addEventListener("click",e=>{
  if(!e.target.closest("[data-pclear]")) return;
  q=""; const i=document.getElementById("pq"); if(i) i.value="";
  const box=document.getElementById("plist"); if(box) box.innerHTML=projectsListHTML();
  const clr=document.querySelector(".search .clr"); if(clr) clr.classList.remove("on");
});
document.querySelectorAll("[data-wa]").forEach(a=>a.href=WA);
document.addEventListener("change",e=>{
  const s=e.target.closest("[data-f]"); if(!s) return;
  F[s.dataset.f]=s.value||null;
  const box=document.getElementById("plist"); if(box) box.innerHTML=projectsListHTML();
});
document.addEventListener("input",e=>{
  const c=e.target.closest("[data-calc]"); if(c){calcUpdate(c);return}
  if(e.target.id==="q"){q=e.target.value;const box=document.getElementById("list");if(box)box.innerHTML=listHTML();const clr=document.querySelector(".search .clr");if(clr)clr.classList.toggle("on",!!q)}
});
document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open]"); if(open){current=open.dataset.open;render();return}
  if(e.target.closest("[data-back]")){current=null;render();return}
  const stop=e.target.closest("[data-stop]"); if(stop) return;
  const ls=e.target.closest("[data-lead-scroll]");
  if(ls){const f=document.querySelector(".lead");if(f){f.scrollIntoView({behavior:"smooth",block:"center"});const n=document.getElementById("ln");if(n)setTimeout(()=>n.focus({preventScroll:true}),350)}return}
  const fav=e.target.closest("[data-fav]");
  if(fav){const n=fav.dataset.fav;favs.has(n)?favs.delete(n):favs.add(n);saveFavs();const p=DATA.projects.find(x=>x.name===n);fav.classList.toggle("on",favs.has(n));fav.textContent=favs.has(n)?"♥":"♡";fav.setAttribute("aria-pressed",favs.has(n));return}
  const sh=e.target.closest("[data-share]");
  if(sh){const n=sh.dataset.share;const url=location.origin+location.pathname+"?open="+encodeURIComponent(n);
    if(navigator.share){navigator.share({title:n,url}).catch(()=>{})}else{navigator.clipboard&&navigator.clipboard.writeText(url);sh.classList.add("on");setTimeout(()=>{sh.classList.remove("on")},1200)}return}
  const tab=e.target.closest("[data-tab]"); if(tab){ptab=tab.dataset.tab;render();return}
  const oa=e.target.closest("[data-offers-all]"); if(oa){F={region:null,dev:null,type:null,beds:null,price:null};render();return}
  const ld=e.target.closest("[data-lead]");
  if(ld){
    const nm=(document.getElementById("ln")||{}).value||"", ph=((document.getElementById("lp")||{}).value||"").replace(/[^0-9+]/g,"");
    const note=document.querySelector("[data-lnote]");
    if(nm.trim().length<2||ph.replace(/\D/g,"").length<8){if(note){note.textContent="اكتب الاسم ورقم موبايل صحيح.";note.classList.add("err")}return}
    if(note){note.classList.remove("err");note.textContent="تمام، سجلنا طلبك وبنجهز رسالتك على واتساب محسن…"}
    sbLead({name:nm.trim(),phone:ph,project_name:ld.dataset.lead,message:"مهتم بمشروع "+ld.dataset.lead}).catch(()=>{});
    window.location.href="https://wa.me/"+PHONE+"?text="+encodeURIComponent("أهلاً محسن، أنا "+nm.trim()+" — "+ph+".\nمهتم بمشروع "+ld.dataset.lead);
    return}
  const dc=e.target.closest("[data-fdev]");
  if(dc){F.dev=F.dev===dc.dataset.fdev?null:dc.dataset.fdev;render();return}
  const mp=e.target.closest("[data-map]");
  if(mp){showMap=!showMap;render();return}
  const v=e.target.closest("[data-view]"); if(v){view=v.dataset.view;current=null;render();return}
  if(e.target.closest("[data-clear]")){q="";const i=document.getElementById("q");if(i)i.value="";const box=document.getElementById("list");if(box)box.innerHTML=listHTML();const clr=document.querySelector(".search .clr");if(clr)clr.classList.remove("on");return}
  const d=e.target.closest("[data-dev]"); if(d){devFilter=devFilter===d.dataset.dev?null:d.dataset.dev;view="home";current=null;render();return}
});
function boot(d){DATA=d;const m=location.search.match(/open=([^&]+)/);if(m)current=decodeURIComponent(m[1]);const dv=location.search.match(/dev=([^&]+)/);if(dv)devFilter=decodeURIComponent(dv[1]);const qq=location.search.match(/q=([^&]+)/);if(qq)q=decodeURIComponent(qq[1].replace(/\+/g," "));const vv=location.search.match(/view=([a-z]+)/);if(vv)view=vv[1];const tb=location.search.match(/tab=([a-z]+)/);if(tb)ptab=tb[1];if(/[?&]map=1/.test(location.search))showMap=true;["region","dev","type","beds","price"].forEach(k=>{const m=location.search.match(new RegExp("f"+k+"=([^&]+)"));if(m)F[k]=decodeURIComponent(m[1])});render()}
sbProjects().then(boot).catch(()=>{fetch("data.json?v="+Date.now()).then(r=>r.json()).then(boot).catch(()=>{document.getElementById("app").innerHTML='<div class="empty">مش قادر أحمّل البيانات.</div>'})});
