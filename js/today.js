/* סטודיו שירז עטר · הבוקר שלי */
/* ===== home tabs: today / contacts / inbox ===== */
function tabsBar(){
  var T=[["today","הבוקר שלי"],["projects","פרויקטים"],["quotes","הצעות מחיר"],["contacts","ספקים ואנשי קשר"],["inbox","מהמייל"]];
  return '<div class="tabs" role="tablist">'+T.map(function(t){ var on=S.tab===t[0];
    return '<button role="tab" aria-selected="'+(on?'true':'false')+'" class="tab'+(on?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>'; }).join("")+'</div>';
}
function wireTabs(){ document.querySelectorAll('[data-tab]').forEach(function(el){ el.onclick=function(){ S.tab=el.dataset.tab; renderHome(); }; }); }
function plusDays(n){ var d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
async function renderToday(){
  var body=$("tabBody"); body.innerHTML='<div class="hint">טוען…</div>';
  var waiting={}, newFiles={};
  try{
    var r=await sb.from("messages").select("project_id,sender_role,created_at").order("created_at",{ascending:false}).limit(300);
    var seen={}; (r.data||[]).forEach(function(x){ if(seen[x.project_id]) return; seen[x.project_id]=1; if(x.sender_role==="client") waiting[x.project_id]=1; });
    var f=await sb.from("client_files").select("project_id,uploader_role,created_at,deleted_at").gte("created_at",new Date(Date.now()-7*864e5).toISOString()).limit(500);
    (f.data||[]).forEach(function(x){ if(x.uploader_role==="client"&&!x.deleted_at) newFiles[x.project_id]=(newFiles[x.project_id]||0)+1; });
  }catch(e){}
  S._today={waiting:waiting,newFiles:newFiles};
  drawToday();
}
function drawToday(){
  var body=$("tabBody"); if(S.tab!=="today"||S.view!=="home"||!body) return;
  var waiting=S._today.waiting, newFiles=S._today.newFiles, F=S.tf;
  var td=today(), wk=plusDays(7), key="studioTicks:"+td, ticks={};
  try{ ticks=JSON.parse(localStorage.getItem(key)||"{}"); }catch(e){}
  var items=[], alerts=[];
  S.projects.forEach(function(P){
    if(F.proj&&F.proj!==P.id) return;
    function add(o){ o.pid=P.id; o.pname=P.name; items.push(o); }
    P.tasks.forEach(function(t,i){ if(t.done||!t.t) return;
      var late=t.due&&t.due<td, isToday=t.due===td, soon=t.due&&t.due<=wk;
      if(!(soon||t.pri==="hi"||t.wait)) return;
      add({block:taskCat(t),task:i,txt:t.t,tag:late?"באיחור":(isToday?"היום":(t.due?fmtDate(t.due):"")),urgent:late||isToday,wait:WAITL[t.wait]?t.wait:""}); });
    if(waiting[P.id]){ add({block:"calls",id:"msg",txt:"לענות להודעת הלקוח בצ׳אט",tag:"הלקוח מחכה",urgent:true}); alerts.push({cls:"bad",pid:P.id,txt:"הודעת לקוח ממתינה לתשובה · "+P.name}); }
    P.suppliers.forEach(function(x,i){ if(x.status==="wait") add({block:"calls",id:"sw"+i,txt:"לקדם סגירה מול "+x.nm+(x.note?" — "+x.note:""),tag:"בתהליך",wait:"supplier"}); });
    var notClosed=P.suppliers.filter(function(x){return x.status==="no";}).map(function(x){return x.nm;});
    if(notClosed.length) add({block:"calls",id:"sn",txt:"ספקים שטרם נסגרו: "+notClosed.slice(0,5).join(", ")+(notClosed.length>5?" ועוד "+(notClosed.length-5):"")});
    P.plans.forEach(function(x,i){ if(x.status!=="done") add({block:"plans",id:"pl"+i,txt:x.nm,tag:x.status==="prog"?"בתהליך":"לביצוע"}); });
    if(newFiles[P.id]) add({block:"approvals",id:"cf",txt:"לעבור על "+newFiles[P.id]+" מסמכים שהלקוח העלה השבוע"});
    var np=P.payments.filter(function(x){return !x.paid;})[0];
    if(np){ var pd=np.due?daysLeft(np.due):null, near=pd!=null&&pd<=7;
      add({block:"approvals",id:"pay",txt:"שכר טרחה — "+np.title+" · "+money(np.amount),tag:pd==null?"":(pd<0?"באיחור":(pd===0?"היום":"בעוד "+pd+" ימים")),urgent:pd!=null&&pd<=0,wait:"client"});
      if(near) alerts.push({cls:pd<=0?"bad":"warn",pid:P.id,txt:(pd<0?"תשלום באיחור":(pd===0?"תשלום היום":"תשלום בעוד "+pd+" ימים"))+" · "+np.title+" ("+money(np.amount)+") · "+P.name}); }
    var offers=P.budgetLines.filter(function(l){return l.status==="offer"&&(+l.amount||0)>0;}).length;
    if(offers) add({block:"approvals",id:"of",txt:offers+" הצעות מחיר בתקציב ממתינות להחלטה",wait:"client"});
    var ffBad=0; (P.ffe||[]).forEach(function(x,i){ var k=ffeRisk(P,x); if(!k) return; if(k.bad) ffBad++;
      add({block:"approvals",id:"ff"+i,txt:"רכש · "+(x.item||x.cat)+" — "+k.txt,urgent:k.bad,wait:x.status==="ordered"?"supplier":(x.status==="pick"||!x.status?"client":"")}); });
    if(ffBad) alerts.push({cls:"bad",pid:P.id,txt:ffBad+" פריטי רכש באיחור או אחרי היעד · "+P.name});
    var dl=daysLeft(P.shoppingDeadline);
    if(dl!=null&&dl<=14){ add({block:"approvals",id:"shop",txt:dl<0?"יעד הרכישות עבר":("נותרו "+dl+" ימים ליעד הרכישות"),urgent:dl<=3,tag:dl<0?"עבר":""});
      alerts.push({cls:dl<=3?"bad":"warn",pid:P.id,txt:(dl<0?"יעד הרכישות עבר":"יעד הרכישות בעוד "+dl+" ימים")+" · "+P.name}); }
  });
  var shown=items.filter(function(x){ return F.type==="all"||(F.type==="urgent"&&x.urgent)||(F.type==="client"&&x.wait==="client")||(F.type==="supplier"&&x.wait==="supplier"); });
  var hr=new Date().getHours(), greet=hr<12?"בוקר טוב":(hr<18?"צהריים טובים":"ערב טוב");
  var h='<div class="sectitle">'+greet+' · '+fmtDate(td)+'</div>';
  // filter bar
  var TY=[["all","הכול"],["urgent","דחוף להיום"],["client","ממתין ללקוח"],["supplier","ממתין לספק"]];
  h+='<div class="filterbar"><label class="klabel" for="tfProj" style="margin:0">פרויקט</label><select class="ipt" id="tfProj" style="width:auto;min-width:170px"><option value="">כל הפרויקטים</option>'+
     S.projects.map(function(p){return '<option value="'+esc(p.id)+'"'+(F.proj===p.id?' selected':'')+'>'+esc(p.name)+'</option>';}).join("")+'</select>'+
     '<div class="chips" role="group" aria-label="סינון לפי סוג">'+TY.map(function(t){ var n=t[0]==="all"?items.length:items.filter(function(x){return (t[0]==="urgent"&&x.urgent)||x.wait===t[0];}).length;
       return '<button class="chip'+(F.type===t[0]?' on':'')+'" aria-pressed="'+(F.type===t[0]?'true':'false')+'" data-tft="'+t[0]+'">'+t[1]+' <b>'+n+'</b></button>'; }).join("")+'</div></div>';
  // critical alerts
  if(alerts.length) h+='<div class="alerts" role="status">'+alerts.map(function(a){ return '<a class="alert '+a.cls+'" data-open="'+esc(a.pid)+'"><span class="dot" aria-hidden="true"></span>'+esc(a.txt)+'</a>'; }).join("")+'</div>';
  // blocks
  [["calls","1 · שיחות ותיאומים"],["plans","2 · תוכניות לביצוע"],["approvals","3 · אישורים ותקציב"]].forEach(function(b){
    var list=shown.filter(function(x){return x.block===b[0];});
    list.sort(function(a,c){ return (c.urgent?1:0)-(a.urgent?1:0); });
    h+='<div class="card block"><h3>'+b[1]+'<span class="role-pill">'+list.length+'</span></h3>';
    if(!list.length) h+='<div class="hint" style="margin:0">אין פריטים בבלוק הזה לפי הסינון הנוכחי.</div>';
    list.forEach(function(x){
      var tk=x.task!=null, idk=x.pid+":"+(tk?("t"+x.task):x.id), on=!tk&&ticks[idk];
      h+='<label class="chk'+(on?' done':'')+(x.urgent?' urgent':'')+'"><input type="checkbox" '+(tk?'data-ttask="'+esc(x.pid)+':'+x.task+'"':'data-tick="'+esc(idk)+'"')+(on?' checked':'')+'><span>'+esc(x.txt)+'</span>'+
         (x.wait?'<span class="tag ro todo">'+WAITL[x.wait]+'</span>':'')+
         (x.tag?'<span class="tag ro '+(x.urgent?'no':'wait')+'">'+esc(x.tag)+'</span>':'')+
         (F.proj?'':'<a class="pchip" data-open="'+esc(x.pid)+'">'+esc(x.pname)+'</a>')+'</label>';
    });
    h+='</div>';
  });
  h+='<div class="hint">סימון משימה כאן מסמן אותה כבוצעה בפרויקט. שאר הסימונים הם תזכורת יומית שנשמרת במכשיר הזה ומתאפסת מחר.</div>';
  body.innerHTML=h;
  $("tfProj").onchange=function(e){ F.proj=e.target.value; drawToday(); };
  document.querySelectorAll('[data-tft]').forEach(function(el){ el.onclick=function(){ F.type=el.dataset.tft; drawToday(); }; });
  document.querySelectorAll('#tabBody [data-open]').forEach(function(el){ el.onclick=function(ev){ ev.preventDefault(); S.activeId=el.dataset.open; S.view="project"; S.preview=false; renderApp(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-tick]').forEach(function(el){ el.onchange=function(){ ticks[el.dataset.tick]=el.checked; try{ localStorage.setItem(key,JSON.stringify(ticks)); }catch(e){} el.parentNode.classList.toggle("done",el.checked); }; });
  document.querySelectorAll('[data-ttask]').forEach(function(el){ el.onchange=function(){ var a=el.dataset.ttask.split(":"), P=byId(a[0]); if(!P) return; P.tasks[+a[1]].done=true; save(P); drawToday(); }; });
}
