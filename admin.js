/* لوحة تحكم بيتك عندي — Supabase auth + CRUD + leads + Excel */
const SB="https://zjkxrbrzvyolsfyvfzhr.supabase.co";
const SB_KEY="sb_publishable_gzvpl00k7iu0h9NM5idZog_s9Zgyn3A";
const AR_M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const STATUS={new:"جديد",contacted:"تم التواصل",interested:"مهتم",closed:"اتقفل"};
let SESS=JSON.parse(localStorage.getItem("beitak_admin")||"null");
let TAB="leads", CACHE={}, LEADS=[], LSTATUS="";

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- auth ---------- */
function saveSess(s){SESS=s;localStorage.setItem("beitak_admin",JSON.stringify(s))}
function dropSess(){SESS=null;localStorage.removeItem("beitak_admin")}
async function signIn(email,pw){
  const r=await fetch(SB+"/auth/v1/token?grant_type=password",{method:"POST",
    headers:{apikey:SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password:pw})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.error_description||d.msg||"الإيميل أو الباسورد غلط");
  saveSess({access_token:d.access_token,refresh_token:d.refresh_token,email:d.user.email,expires_at:Date.now()+(d.expires_in||3600)*1000});
  return d.user;
}
async function freshToken(){
  if(!SESS) throw new Error("no session");
  if(Date.now()<SESS.expires_at-60000) return SESS.access_token;
  const r=await fetch(SB+"/auth/v1/token?grant_type=refresh_token",{method:"POST",
    headers:{apikey:SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:SESS.refresh_token})});
  if(!r.ok){dropSess();location.reload();throw new Error("انتهت الجلسة")}
  const d=await r.json();
  saveSess({...SESS,access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+(d.expires_in||3600)*1000});
  return d.access_token;
}
async function api(path,opts={},retry=true){
  const t=await freshToken();
  const r=await fetch(SB+"/rest/v1/"+path,{...opts,headers:{apikey:SB_KEY,Authorization:"Bearer "+t,"Content-Type":"application/json",...(opts.headers||{})}});
  if(r.status===401&&retry){SESS.expires_at=0;return api(path,opts,false)}
  if(!r.ok){let m="";try{m=(await r.json()).message||""}catch(e){};throw new Error(m||("خطأ "+r.status))}
  const txt=await r.text();
  return txt?JSON.parse(txt):null;
}
const list=(table,q)=>api(table+(q||"?select=*"));

/* ---------- schema ---------- */
const SCHEMA={
  leads:{title:"العملاء",readonly:true,cols:[
    {k:"created_at",t:"التاريخ",fmt:v=>v?new Date(v).toLocaleString("ar-EG",{dateStyle:"short",timeStyle:"short"}):""},
    {k:"name",t:"الاسم"},{k:"phone",t:"الموبايل"},{k:"project_name",t:"المشروع"},
    {k:"status",t:"الحالة",status:true},{k:"note",t:"ملاحظة"}]},
  projects:{title:"المشروعات",order:"sort_order.asc",cols:[
    {k:"name",t:"المشروع"},{k:"dev",t:"المطور"},{k:"area",t:"المنطقة"},
    {k:"price_from",t:"يبدأ من",fmt:v=>v?Number(v).toLocaleString("en-US"):""},
    {k:"is_published",t:"منشور",fmt:v=>v?"نعم":"لأ"}],
    fields:[
      {k:"name",t:"اسم المشروع",req:1},{k:"name_ar",t:"الاسم بالعربي"},
      {k:"developer_id",t:"المطور",fk:"developers",req:1},{k:"area_id",t:"المنطقة",fk:"areas"},
      {k:"price_from",t:"يبدأ من (جنيه)",num:1},{k:"lat",t:"Latitude",num:1},{k:"lng",t:"Longitude",num:1},
      {k:"about",t:"نبذة عن المشروع",area:1},
      {k:"features",t:"المميزات — سطر لكل ميزة",area:1,list:1},
      {k:"services",t:"الخدمات — سطر لكل خدمة",area:1,list:1},
      {k:"photos",t:"صور المشروع — رابط في كل سطر",area:1,list:1,upload:1},
      {k:"master_plan_url",t:"رابط المخطط العام"},
      {k:"is_published",t:"منشور",bool:1},{k:"sort_order",t:"الترتيب",num:1}]},
  units:{title:"الوحدات",order:"sort_order.asc",cols:[
    {k:"proj",t:"المشروع"},{k:"phase_name",t:"المرحلة"},{k:"type",t:"النوع"},{k:"beds",t:"غرف"},
    {k:"area",t:"المساحة"},{k:"price_from",t:"السعر من",fmt:v=>v?Number(v).toLocaleString("en-US"):""},
    {k:"price_to",t:"إلى",fmt:v=>v?Number(v).toLocaleString("en-US"):""},{k:"source",t:"المصدر"},{k:"date_text",t:"تاريخ السعر"}],
    fields:[
      {k:"project_id",t:"المشروع",fk:"projects",req:1},{k:"phase_name",t:"المرحلة"},
      {k:"type",t:"النوع"},{k:"beds",t:"غرف",num:1},{k:"area",t:"المساحة"},
      {k:"price_from",t:"السعر من",num:1},{k:"price_to",t:"السعر إلى",num:1},
      {k:"price_kind",t:"نوع السعر"},{k:"source",t:"المصدر"},{k:"date_text",t:"تاريخ السعر"},
      {k:"sort_order",t:"الترتيب",num:1}]},
  payment_plans:{title:"خطط السداد",order:"sort_order.asc",cols:[
    {k:"proj",t:"المشروع"},{k:"phase_name",t:"المرحلة"},{k:"delivery",t:"التسليم"},
    {k:"down_payment_pct",t:"المقدم %"},{k:"years",t:"سنوات"},{k:"plan_text_ar",t:"نص الخطة"},{k:"source",t:"المصدر"}],
    fields:[
      {k:"project_id",t:"المشروع",fk:"projects",req:1},{k:"phase_name",t:"المرحلة",req:1},
      {k:"delivery",t:"التسليم"},{k:"delivery_source",t:"مصدر التسليم"},
      {k:"down_payment_pct",t:"المقدم %",num:1},{k:"years",t:"عدد السنوات",num:1},
      {k:"first_installment_after",t:"أول قسط بعد"},
      {k:"plan_text_ar",t:"نص الخطة كما يظهر",area:1},{k:"plan_raw",t:"الخطة الأصلية",area:1},
      {k:"source",t:"المصدر"},{k:"source_date",t:"تاريخ المصدر"},{k:"sort_order",t:"الترتيب",num:1}]},
  developers:{title:"المطورون",order:"sort_order.asc",cols:[
    {k:"name",t:"المطور"},{k:"name_ar",t:"بالعربي"},{k:"logo_url",t:"اللوجو",logo:1},{k:"sort_order",t:"الترتيب"}],
    fields:[{k:"name",t:"اسم المطور",req:1},{k:"name_ar",t:"الاسم بالعربي"},
      {k:"logo_url",t:"اللوجو — رابط أو ارفع صورة",upload:1},{k:"sort_order",t:"الترتيب",num:1}]},
  areas:{title:"المناطق",cols:[{k:"name",t:"المنطقة"}],fields:[{k:"name",t:"اسم المنطقة",req:1}]}
};
const ORDER=["leads","projects","units","payment_plans","developers","areas"];

/* ---------- boot ---------- */
async function boot(){
  if(!SESS){$("#gate").hidden=false;$("#app").hidden=true;return}
  $("#gate").hidden=true;$("#app").hidden=false;
  $("#who").textContent=SESS.email||"";
  renderTabs();
  await loadRefs();
  await renderView();
}
function renderTabs(){
  $("#tabs").innerHTML=ORDER.map(t=>`<button class="tab${t===TAB?" on":""}" data-tab="${t}">${SCHEMA[t].title}</button>`).join("");
}
async function loadRefs(){
  const [devs,areas,projs]=await Promise.all([list("developers"),list("areas"),list("projects","?select=id,name&order=sort_order.asc")]);
  CACHE={developers:devs||[],areas:areas||[],projects:projs||[]};
  CACHE.devName=Object.fromEntries((devs||[]).map(d=>[d.id,d.name]));
  CACHE.areaName=Object.fromEntries((areas||[]).map(a=>[a.id,a.name]));
  CACHE.projName=Object.fromEntries((projs||[]).map(p=>[p.id,p.name]));
}

/* ---------- views ---------- */
async function renderView(){
  if(TAB==="leads") return renderLeads();
  const sc=SCHEMA[TAB];
  const rows=await list(TAB,"?select=*"+(sc.order?"&order="+sc.order:""));
  const body=rows.length?rows.map(r=>`<tr>${sc.cols.map(c=>`<td>${cell(r,c)}</td>`).join("")}
    <td><button class="btn sm" data-edit="${r.id}">تعديل</button> <button class="btn sm danger" data-del="${r.id}">حذف</button></td></tr>`).join("")
    :`<tr><td colspan="${sc.cols.length+1}">مفيش بيانات لسه.</td></tr>`;
  $("#view").innerHTML=`
    <div class="bar"><button class="btn gold" data-add="1">+ إضافة</button><div class="sp"></div>
      <span class="hint">${rows.length} صف</span></div>
    <table><thead><tr>${sc.cols.map(c=>`<th>${c.t}</th>`).join("")}<th></th></tr></thead><tbody>${body}</tbody></table>`;
  $("#view").dataset.rows=JSON.stringify(rows);
}
function cell(r,c){
  let v=r[c.k];
  if(c.k==="dev") v=CACHE.devName[r.developer_id]||"";
  if(c.k==="area") v=CACHE.areaName[r.area_id]||"";
  if(c.k==="proj") v=CACHE.projName[r.project_id]||"";
  if(c.status) return `<span class="pill ${esc(r[c.k])}">${esc(STATUS[r[c.k]]||r[c.k]||"")}</span>`;
  if(c.logo) return v?`<img class="thumb" src="${esc(v)}" alt="">`:"";
  if(c.fmt) return esc(c.fmt(v));
  if(Array.isArray(v)) return esc(v.slice(0,3).join(" · "));
  return esc(v);
}
async function renderLeads(){
  let q="?select=*&order=created_at.desc";
  if(LSTATUS) q+="&status=eq."+encodeURIComponent(LSTATUS);
  LEADS=await list("leads",q)||[];
  const chips=["",...Object.keys(STATUS)].map(s=>`<button class="tab${LSTATUS===s?" on":""}" data-lstatus="${s}">${s?STATUS[s]:"الكل"}</button>`).join("");
  const rows=LEADS.length?LEADS.map(l=>`<tr>
    <td>${esc(new Date(l.created_at).toLocaleString("ar-EG",{dateStyle:"short",timeStyle:"short"}))}</td>
    <td>${esc(l.name)}</td><td dir="ltr">${esc(l.phone)}</td><td>${esc(l.project_name||"")}</td>
    <td><select data-status="${l.id}">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}"${l.status===k?" selected":""}>${v}</option>`).join("")}</select></td>
    <td><input data-note="${l.id}" value="${esc(l.note||"")}" placeholder="ملاحظة"></td>
    <td><a class="btn sm" href="https://wa.me/${esc(String(l.phone).replace(/[^0-9]/g,"").replace(/^0/,"20"))}" target="_blank" rel="noopener">واتساب</a></td></tr>`).join("")
    :`<tr><td colspan="7">مفيش عملاء لسه.</td></tr>`;
  $("#view").innerHTML=`
    <div class="bar"><button class="btn gold" id="xlsx">تصدير Excel</button><div class="sp"></div>
      <span class="hint">${LEADS.length} عميل</span></div>
    <div class="tabs">${chips}</div>
    <table><thead><tr><th>التاريخ</th><th>الاسم</th><th>الموبايل</th><th>المشروع</th><th>الحالة</th><th>ملاحظة</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

/* ---------- modal form ---------- */
function openForm(row){
  const sc=SCHEMA[TAB]; const r=row||{};
  $("#modal-title").textContent=(row?"تعديل — ":"إضافة — ")+sc.title;
  $("#modal-form").innerHTML=sc.fields.map(f=>{
    const v=r[f.k];
    let input;
    if(f.fk){input=`<select name="${f.k}"><option value="">—</option>${(CACHE[f.fk]||[]).map(o=>`<option value="${o.id}"${String(v)===String(o.id)?" selected":""}>${esc(o.name)}</option>`).join("")}</select>`}
    else if(f.bool){input=`<select name="${f.k}"><option value="true"${v!==false?" selected":""}>نعم</option><option value="false"${v===false?" selected":""}>لأ</option></select>`}
    else if(f.area){input=`<textarea name="${f.k}">${esc(Array.isArray(v)?v.join("\n"):(v||""))}</textarea>`}
    else input=`<input name="${f.k}" value="${esc(v==null?"":v)}"${f.num?' type="number" step="any"':""}>`;
    const up=f.upload?`<div class="imgs" data-upbox="${f.k}"><label class="btn sm">ارفع صورة<input type="file" accept="image/*" data-upload="${f.k}" hidden></label></div>`:"";
    return `<div class="row"><label>${f.t}${f.req?' <span style="color:#ff9a9a">*</span>':""}</label>${input}${up}</div>`;
  }).join("")+`<div class="actions"><button class="btn gold" type="submit">حفظ</button><button class="btn ghost" type="button" id="cancel">إلغاء</button></div>`;
  $("#modal").hidden=false;
  $("#modal").dataset.id=row?row.id:"";
  $("#cancel").onclick=()=>{$("#modal").hidden=true};
  $("#modal-form").onsubmit=saveForm;
  $("#modal-form").querySelectorAll("[data-upload]").forEach(inp=>inp.onchange=()=>uploadInto(inp));
}
async function uploadInto(inp){
  const file=inp.files[0]; if(!file) return;
  const t=await freshToken();
  const path="uploads/"+Date.now()+"-"+file.name.replace(/[^A-Za-z0-9._-]/g,"_");
  const r=await fetch(SB+"/storage/v1/object/media/"+path,{method:"POST",headers:{apikey:SB_KEY,Authorization:"Bearer "+t,"Content-Type":file.type||"application/octet-stream"},body:file});
  if(!r.ok){alert("الرفع فشل: "+(await r.text()).slice(0,120));return}
  const url=SB+"/storage/v1/object/public/media/"+path;
  const key=inp.dataset.upload; const field=$("#modal-form").querySelector(`[name="${key}"]`);
  if(field){field.value=field.value?field.value+"\n"+url:url}
  const box=$(`[data-upbox="${key}"]`); if(box){const im=document.createElement("img");im.src=url;box.appendChild(im)}
}
async function saveForm(e){
  e.preventDefault();
  const fd=new FormData(e.target); const sc=SCHEMA[TAB]; const row={};
  sc.fields.forEach(f=>{
    let v=fd.get(f.k);
    if(f.list) row[f.k]=String(v||"").split("\n").map(s=>s.trim()).filter(Boolean);
    else if(f.bool) row[f.k]=v==="true";
    else if(f.num) row[f.k]=v===""||v==null?null:Number(v);
    else row[f.k]=(v===""||v==null)?null:v;
  });
  const id=$("#modal").dataset.id;
  try{
    if(id) await api(TAB+"?id=eq."+id,{method:"PATCH",body:JSON.stringify(row)});
    else await api(TAB,{method:"POST",body:JSON.stringify(row),headers:{Prefer:"return=minimal"}});
    $("#modal").hidden=true; await loadRefs(); await renderView();
  }catch(err){alert("ماحفظش: "+err.message)}
}

/* ---------- events ---------- */
document.addEventListener("click",async e=>{
  const t=e.target;
  if(t.dataset.tab){TAB=t.dataset.tab;renderTabs();await renderView();return}
  if(t.dataset.add){openForm(null);return}
  if(t.dataset.edit){const rows=JSON.parse($("#view").dataset.rows||"[]");openForm(rows.find(r=>String(r.id)===t.dataset.edit));return}
  if(t.dataset.del){
    if(!confirm("متأكد من الحذف؟"))return;
    try{await api(TAB+"?id=eq."+t.dataset.del,{method:"DELETE"});await renderView()}catch(err){alert("ماحذفش: "+err.message)}
    return}
  if(t.dataset.lstatus!==undefined){LSTATUS=t.dataset.lstatus;await renderLeads();return}
  if(t.id==="xlsx"){exportXlsx();return}
  if(t.id==="logout"){dropSess();location.reload();return}
});
document.addEventListener("change",async e=>{
  const s=e.target;
  if(s.dataset.status){
    try{await api("leads?id=eq."+s.dataset.status,{method:"PATCH",body:JSON.stringify({status:s.value})});}catch(err){alert("ماتحفظش: "+err.message)}
    return}
});
document.addEventListener("blur",async e=>{
  const n=e.target;
  if(n.dataset&&n.dataset.note){
    try{await api("leads?id=eq."+n.dataset.note,{method:"PATCH",body:JSON.stringify({note:n.value})});}catch(err){}
  }
},true);
$("#loginform").addEventListener("submit",async e=>{
  e.preventDefault(); const btn=$("#loginbtn"); btn.disabled=true; $("#gate-note").textContent="";
  try{await signIn($("#em").value.trim(),$("#pw").value); await boot();}
  catch(err){$("#gate-note").textContent=err.message;$("#gate-note").classList.add("err")}
  finally{btn.disabled=false}
});
$("#modal-close").onclick=()=>{$("#modal").hidden=true};

/* ---------- xlsx ---------- */
function crc32(u8){
  let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}
  let crc=0xFFFFFFFF;for(let i=0;i<u8.length;i++)crc=t[(crc^u8[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function zipStore(files){
  const enc=new TextEncoder(); const parts=[]; const central=[]; let off=0;
  files.forEach(f=>{
    const name=enc.encode(f.name); const data=typeof f.data==="string"?enc.encode(f.data):f.data;
    const crc=crc32(data);
    const lh=new Uint8Array(30+name.length); const dv=new DataView(lh.buffer);
    dv.setUint32(0,0x04034b50,true); dv.setUint16(4,20,true); dv.setUint16(6,0x0800,true);
    dv.setUint16(8,0,true); dv.setUint16(10,0,true); dv.setUint16(12,0,true);
    dv.setUint32(14,crc,true); dv.setUint32(18,data.length,true); dv.setUint32(22,data.length,true);
    dv.setUint16(26,name.length,true); dv.setUint16(28,0,true);
    lh.set(name,30);
    parts.push(lh,data);
    const cd=new Uint8Array(46+name.length); const cv=new DataView(cd.buffer);
    cv.setUint32(0,0x02014b50,true); cv.setUint16(4,20,true); cv.setUint16(6,20,true);
    cv.setUint16(8,0x0800,true); cv.setUint16(10,0,true); cv.setUint16(12,0,true); cv.setUint16(14,0,true);
    cv.setUint32(16,crc,true); cv.setUint32(20,data.length,true); cv.setUint32(24,data.length,true);
    cv.setUint16(28,name.length,true); cv.setUint16(30,0,true); cv.setUint16(32,0,true);
    cv.setUint16(34,0,true); cv.setUint16(36,0,true); cv.setUint32(38,0,true); cv.setUint32(42,off,true);
    cd.set(name,46);
    central.push(cd); off+=lh.length+data.length;
  });
  const cdSize=central.reduce((s,c)=>s+c.length,0);
  const end=new Uint8Array(22); const ev=new DataView(end.buffer);
  ev.setUint32(0,0x06054b50,true); ev.setUint16(8,files.length,true); ev.setUint16(10,files.length,true);
  ev.setUint32(12,cdSize,true); ev.setUint32(16,off,true);
  return new Blob([...parts,...central,end],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
function colName(i){let s="";i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s}
function sheetXml(rows){
  const xesc=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  const body=rows.map((r,ri)=>`<row r="${ri+1}">`+r.map((v,ci)=>{
    const ref=colName(ci)+(ri+1);
    if(typeof v==="number"&&isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
    return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(v==null?"":v)}</t></is></c>`;
  }).join("")+`</row>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
}
function exportXlsx(){
  const head=["التاريخ","الاسم","الموبايل","المشروع","الحالة","ملاحظة"];
  const rows=[head].concat(LEADS.map(l=>[new Date(l.created_at).toLocaleString("ar-EG"),l.name,l.phone,l.project_name||"",STATUS[l.status]||l.status||"",l.note||""]));
  const files=[
    {name:"[Content_Types].xml",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`},
    {name:"_rels/.rels",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
    {name:"xl/workbook.xml",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="العملاء" sheetId="1" r:id="rId1"/></sheets></workbook>`},
    {name:"xl/_rels/workbook.xml.rels",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`},
    {name:"xl/worksheets/sheet1.xml",data:sheetXml(rows)}
  ];
  const blob=zipStore(files);
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="beitak-leads-"+new Date().toISOString().slice(0,10)+".xlsx";
  document.body.appendChild(a); a.click(); a.remove();
}

boot().catch(()=>{});
