/* סטודיו שירז עטר · הגדרות, חיבור ל-Supabase, עזרים, שמירה ובדיקת גרסה */
var SB_URL="https://lugrtbedmrntcalgkikt.supabase.co";
var SB_KEY="sb_publishable_dPXXyx-vhCMWBaUNNOAauQ_eUwN_6gu";
var app=document.getElementById("app");
// always run the newest published version: compare with the server copy and reload once if it is newer
var lastVerCheck=0;
async function checkVersion(){
  if(Date.now()-lastVerCheck<120000) return; lastVerCheck=Date.now();
  try{
    var t=await fetch("index.html?cb="+Date.now(),{cache:"no-store"}).then(function(r){return r.text();});
    var m=t.match(/var BUILD="([^"]+)"/); if(!m||m[1]===BUILD||m[1].indexOf("__")===0) return;
    if(sessionStorage.getItem("reloadedFor")===m[1]) return;
    sessionStorage.setItem("reloadedFor",m[1]);
    if(window.caches){ var ks=await caches.keys(); await Promise.all(ks.map(function(k){return caches.delete(k);})); }
    location.replace(location.pathname+"?v="+encodeURIComponent(m[1]));
  }catch(e){}
}
checkVersion();
document.addEventListener("visibilitychange",function(){ if(!document.hidden) checkVersion(); });
if(!window.supabase){ app.innerHTML='<div style="padding:40px;text-align:center">לא ניתן לטעון את המערכת. בדקי חיבור לאינטרנט ורענני.</div>'; throw new Error("supabase library not loaded"); }
var sb=window.supabase.createClient(SB_URL,SB_KEY);

var S={role:null, view:"home", projects:[], activeId:null, email:"", showNew:false, chatDraft:{}, tab:"today", preview:false, contacts:[], tf:{proj:"",type:"all"}};
var chatTimer=null;
var refreshTimer=null;

/* ===== helpers ===== */
function money(n){ return "₪"+(+n||0).toLocaleString("en-US"); }
function esc(s){ return (s==null?"":String(s)).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function daysLeft(d){ if(!d) return null; var t=new Date(d+"T00:00:00"); var now=new Date(); now.setHours(0,0,0,0); return Math.round((t-now)/86400000); }
function overall(P){ var s=P.stages; if(!s.length) return 0; return Math.round(s.reduce(function(a,b){return a+(+b.pct||0);},0)/s.length); }
function $(id){ return document.getElementById(id); }
// strips spaces and invisible direction marks that Hebrew keyboards / copy-paste can add to an address
function cleanEmail(v){ return String(v||"").replace(/[^\x21-\x7E]/g,"").toLowerCase(); }
function byId(id){ return S.projects.filter(function(p){return p.id===id;})[0]; }
function active(){ return byId(S.activeId)||S.projects[0]; }

function fromRow(r){
  var d=r.data||{};
  var lines=d.budgetLines;
  if(!lines){ // one-time migration from the old three totals
    lines=[]; var b=d.budget||{};
    if(+b.committed) lines.push({nm:"מחויב · יתרת פתיחה",amount:+b.committed,paid:0,status:"commit"});
    if(+b.offers)    lines.push({nm:"בהצעות מחיר · יתרת פתיחה",amount:+b.offers,paid:0,status:"offer"});
    if(+b.estimates) lines.push({nm:"הערכות · יתרת פתיחה",amount:+b.estimates,paid:0,status:"est"});
  }
  return { id:r.id, name:r.name||"", client:r.client_name||"", category:r.category||"כללי",
    clientEmail:r.client_email||"", designer:r.designer||"שירז עטר · אדריכלות ועיצוב פנים",
    shoppingDeadline:r.shopping_deadline||"",
    stages:d.stages||[], payments:d.payments||[], suppliers:d.suppliers||[], plans:d.plans||[],
    budgetLines:lines, tasks:d.tasks||[], journal:d.journal||[], docs:d.docs||[], vis:d.vis||{}, clientBudget:d.clientBudget||[], ffe:d.ffe||[] };
}
function toRow(P){
  return { name:P.name||"פרויקט", client_name:P.client||"", category:P.category||"כללי",
    client_email:(P.clientEmail&&P.clientEmail.trim())?P.clientEmail.trim().toLowerCase():null,
    shopping_deadline:P.shoppingDeadline||null,
    data:{stages:P.stages,payments:P.payments,suppliers:P.suppliers,plans:P.plans,
          budgetLines:P.budgetLines,tasks:P.tasks,journal:P.journal,docs:P.docs,vis:P.vis||{},ffe:P.ffe||[]} };
}
function today(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
function fmtDate(s){ if(!s) return ""; var p=String(s).slice(0,10).split("-"); return p.length===3? p[2]+"/"+p[1]+"/"+p[0] : s; }
function allFiles(P){ var a=P.docs.map(function(f){return f.path;}); P.plans.forEach(function(p){ (p.files||[]).forEach(function(f){ a.push(f.path); }); }); return a; }
async function openFile(path){
  var w=window.open("about:blank","_blank");
  var r=await sb.storage.from("plans").createSignedUrl(path,300);
  if(r.error||!r.data){ if(w) w.close(); setStat("לא ניתן לפתוח את הקובץ",true); return; }
  if(w) w.location=r.data.signedUrl; else location.href=r.data.signedUrl;
}
function wireFiles(){ document.querySelectorAll('[data-file]').forEach(function(el){ el.onclick=function(){ openFile(el.dataset.file); }; }); }
function defaultStages(){
  return [{nm:"שלב א' · תכנון ואפיון",pct:0},{nm:"שלב ב' · תכניות עבודה ואישורים",pct:0},
          {nm:"שלב ג' · ביצוע ובנייה",pct:0},{nm:"שלב ד' · גמרים ומסירה",pct:0}];
}

/* ===== saving (admin) ===== */
var saveTimer=null, pending={};
function setStat(t,bad){ var e=$("saveStat"); if(e){ e.textContent=t; e.style.color=bad?"var(--bad)":"var(--muted)"; } }
function save(P){ pending[P.id]=P; setStat("שומר…"); clearTimeout(saveTimer); saveTimer=setTimeout(flush,600); }
async function flush(){
  var ids=Object.keys(pending), list=ids.map(function(k){return pending[k];}); pending={};
  for(var i=0;i<list.length;i++){
    var r=await sb.from("projects").update(toRow(list[i])).eq("id",list[i].id);
    if(r.error){ setStat("שגיאת שמירה — בדקי חיבור",true); pending[list[i].id]=list[i]; return; }
  }
  setStat("נשמר ✓"); paintBell();
}
