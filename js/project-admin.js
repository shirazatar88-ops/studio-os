/* סטודיו שירז עטר · מסך הפרויקט של המנהלת */
/* ===== admin project ===== */
function renderAdmin(){
  var P=active(), m=$("main");
  var dl=daysLeft(P.shoppingDeadline);
  var paid=P.payments.filter(function(p){return p.paid;}).reduce(function(a,b){return a+(+b.amount||0);},0);
  var totalFee=P.payments.reduce(function(a,b){return a+(+b.amount||0);},0);
  var closed=P.suppliers.filter(function(s){return s.status==="ok";}).length;
  var openTasks=P.tasks.filter(function(t){return !t.done;}).length;
  var h='<div class="grid">';
  h+='<div class="card"><h3>התקדמות כללית</h3><div class="kpi">'+overall(P)+'<small>%</small></div><div class="bar" style="margin-top:10px"><i style="width:'+overall(P)+'%"></i></div></div>';
  h+='<div class="card"><h3>ימי רכישות שנותרו</h3><div class="kpi">'+(dl==null?"—":dl)+' <small>ימים</small></div><div class="klabel">יעד: <input class="ipt" style="width:160px;display:inline-block" type="date" id="dlDate" value="'+esc(P.shoppingDeadline)+'"></div></div>';
  h+='<div class="card"><h3>ספקים שנסגרו</h3><div class="kpi">'+closed+' <small>/ '+P.suppliers.length+'</small></div><div class="klabel">'+(P.suppliers.length-closed)+' עדיין פתוחים</div></div>';
  h+='<div class="card"><h3>שכר הטרחה שלי</h3><div class="kpi">'+money(paid)+'</div><div class="klabel">מתוך '+money(totalFee)+' · יתרה '+money(totalFee-paid)+'</div></div></div>';

  h+='<div class="sectitle">פרטי הפרויקט</div><div class="card"><div class="cred">'+
     '<div><label class="klabel">שם הפרויקט</label><input class="ipt" id="pName" value="'+esc(P.name)+'"></div>'+
     '<div><label class="klabel">לקוח</label><input class="ipt" id="pClient" value="'+esc(P.client)+'"></div>'+
     '<div><label class="klabel">קטגוריה</label><input class="ipt" id="pCat" value="'+esc(P.category)+'"></div></div></div>';

  h+='<div class="sectitle">משימות <span style="font-size:11px;color:var(--muted);font-weight:400">· '+openTasks+' פתוחות · פנימי</span></div><div class="card">'+tasksTable(P)+'</div>';
  h+='<div class="sectitle">תקציב הפרויקט <span style="font-size:11px;color:var(--muted);font-weight:400">· פנימי, לא מוצג ללקוח</span></div><div class="card">'+budgetTable(P)+'<div class="hint">לחיצה על התגית: מחויב ← בהצעה ← הערכה. הסכומים כוללים מע״מ. הלקוח רואה רק שורות שסומנו ב״הצג ללקוח״ (שם, סכום, שולם ויתרה), תחת ״תשלומים לקבלן ולספקים״. כברירת מחדל הכול מוסתר.</div></div>';
  h+='<div class="sectitle">שלבי התקדמות</div><div class="card">'+stagesHtml(P,true)+'</div>';
  h+='<div class="sectitle">שלבי תשלום · שכר טרחה <span style="font-size:11px;color:var(--muted);font-weight:400">· מוצג ללקוח (מה שולם ומה ממתין) — ניתן לכיבוי ב״מה הלקוח רואה״</span></div><div class="card">'+paymentsTable(P,true)+'</div>';
  h+='<div class="sectitle">ספקים · סטטוס סגירה</div><div class="card">'+suppliersTable(P,true)+'<div class="hint">לחיצה על התגית: סגור ← בתהליך ← לא סגור. ספק מוצג ללקוח אוטומטית רק כשהוא "סגור"; המתג מאפשר להציג או להסתיר ספק בודד ידנית (שינוי סטטוס מחזיר אותו למצב האוטומטי). ההערות פנימיות תמיד.</div></div>';
  h+='<div class="sectitle">תוכניות עבודה</div><div class="card">'+plansTable(P,true)+'<div class="hint">לחיצה על התגית: הושלם ← בתהליך ← לביצוע. שינוי מספר גרסה מבטל את הסימון ״מאושר לביצוע״ עד שתאשרי את הגרסה החדשה, ומעדכן את התאריך. קבצים שמועלים כאן (עד 50MB לקובץ) זמינים גם ללקוח של הפרויקט.</div></div>';
  h+='<div class="sectitle">מעקב רכישות וחומרים <span style="font-size:11px;color:var(--muted);font-weight:400">· FF&amp;E</span></div><div class="card">'+ffeTable(P,true)+'</div>';
  h+='<div class="sectitle">יומן פגישות <span style="font-size:11px;color:var(--muted);font-weight:400">· פנימי</span></div><div class="card">'+journalHtml(P)+'</div>';

  h+='<div class="sectitle">מסמכי הפרויקט</div><div class="card">'+docsHtml(P,true)+'</div>';
  h+='<div class="sectitle">הודעות עם הלקוח</div><div class="card">'+chatBox()+'</div>';
  h+='<div class="sectitle">קבלות, הצעות מחיר ומסמכים מהלקוח</div><div class="card">'+clientFilesBox()+'</div>';
  h+='<div class="sectitle">מה הלקוח רואה</div><div class="card">'+visHtml(P)+'<div class="hint">כיבוי מתג מסתיר את החלק הזה מהלקוח (נאכף בשרת, לא רק במסך). שלבי ההתקדמות מוצגים תמיד. שורות תקציב שלא סומנו, אחוזי עמלה, המשימות, היומן, ההערות הפנימיות ומסמכים פנימיים אינם מוצגים ללקוח אף פעם. כדי לראות בדיוק מה הלקוח רואה, הפעילי "תצוגת לקוח" למעלה.</div></div>';
  h+='<div class="sectitle">גישת הלקוח לפרויקט זה</div><div class="card"><div class="cred">'+
     '<div><label class="klabel">האימייל של הלקוח</label><input class="ipt" id="cEmail" type="email" dir="ltr" value="'+esc(P.clientEmail)+'" placeholder="client@example.com"></div></div>'+
     '<div class="hint">הלקוח נכנס לכתובת המערכת, לוחץ "כניסה ראשונה", ויוצר סיסמה עם האימייל הזה בדיוק. הוא יראה רק את הפרויקט הזה: שלבים, תשלומים, ימי רכישות, ספקים ותוכניות. התקציב הפנימי וההערות לא מוצגים לו.</div></div>';

  h+='<div class="sectitle" style="color:var(--bad);border-color:var(--bad)">אזור מסוכן</div><div class="card"><button class="btn ghost sm" id="delProj" style="color:var(--bad);border-color:#e3c3bd">מחק את הפרויקט הזה</button></div>';
  m.innerHTML=h;
  wireAdmin(P);
  wireChat(P);
  wireClientFiles(P);
  buildNav();
  document.querySelectorAll('[data-vis]').forEach(function(el){ el.onclick=function(){ var k=el.dataset.vis; P.vis=P.vis||{}; P.vis[k]=(P.vis[k]===false); save(P); renderAdmin(); }; });
}
function wireAdmin(P){
  function re(){ save(P); renderAdmin(); }
  $("pName").onchange=function(e){ P.name=e.target.value; save(P); };
  $("pClient").onchange=function(e){ P.client=e.target.value; save(P); };
  $("pCat").onchange=function(e){ P.category=e.target.value||"כללי"; save(P); };
  $("cEmail").onchange=function(e){ P.clientEmail=e.target.value.trim(); save(P); };
  $("dlDate").onchange=function(e){ P.shoppingDeadline=e.target.value; re(); };
  $("delProj").onclick=async function(){
    if(!confirm('למחוק את הפרויקט "'+P.name+'"? פעולה בלתי הפיכה.')) return;
    delete pending[P.id];
    var fl=allFiles(P);
    var cfr=await sb.from("client_files").select("path").eq("project_id",P.id); (cfr.data||[]).forEach(function(x){ fl.push(x.path); });
    if(fl.length) await sb.storage.from("plans").remove(fl);
    var r=await sb.from("projects").delete().eq("id",P.id);
    if(r.error){ setStat("המחיקה נכשלה",true); return; }
    S.projects=S.projects.filter(function(x){return x.id!==P.id;}); S.view="home"; renderApp();
  };
  document.querySelectorAll('[data-stage]').forEach(function(el){
    el.oninput=function(){ P.stages[+el.dataset.stage].pct=+el.value; el.nextElementSibling.textContent=el.value+'%'; };
    el.onchange=re;
  });
  var ap=$("addPay"); if(ap) ap.onclick=function(){ P.payments.push({title:"אבן דרך חדשה",amount:0,paid:false}); re(); };
  document.querySelectorAll('[data-pay]').forEach(function(el){ el.onclick=function(){ var i=+el.dataset.pay; P.payments[i].paid=!P.payments[i].paid; re(); }; });
  document.querySelectorAll('[data-delpay]').forEach(function(el){ el.onclick=function(){ P.payments.splice(+el.dataset.delpay,1); re(); }; });
  document.querySelectorAll('[data-payf]').forEach(function(el){ el.onchange=function(){ P.payments[+el.dataset.i][el.dataset.payf]= el.dataset.payf==="amount"?(+el.value||0):el.value; re(); }; });
  var as=$("addSup"); if(as) as.onclick=function(){ P.suppliers.push({nm:"ספק חדש",trade:"",status:"no",note:""}); re(); };
  document.querySelectorAll('[data-sup]').forEach(function(el){ el.onclick=function(){ var i=+el.dataset.sup; P.suppliers[i].status=({ok:"wait",wait:"no",no:"ok"})[P.suppliers[i].status]||"no"; delete P.suppliers[i].show; re(); }; });
  document.querySelectorAll('[data-sshow]').forEach(function(el){ el.onclick=function(){ var x=P.suppliers[+el.dataset.sshow];
    if(supVisible(x)){ if(x.status==="ok") x.show=false; else delete x.show; } else { if(x.status==="ok") delete x.show; else x.show=true; } re(); }; });
  document.querySelectorAll('[data-delsup]').forEach(function(el){ el.onclick=function(){ P.suppliers.splice(+el.dataset.delsup,1); re(); }; });
  document.querySelectorAll('[data-sfield]').forEach(function(el){ el.onchange=function(){ P.suppliers[+el.dataset.i][el.dataset.sfield]=el.value; save(P); }; });
  var apl=$("addPlan"); if(apl) apl.onclick=function(){ P.plans.push({nm:"תכנית חדשה",status:"todo"}); re(); };
  document.querySelectorAll('[data-plan]').forEach(function(el){ el.onclick=function(){ var i=+el.dataset.plan; P.plans[i].status=({done:"prog",prog:"todo",todo:"done"})[P.plans[i].status]||"todo"; re(); }; });
  document.querySelectorAll('[data-delplan]').forEach(function(el){ el.onclick=async function(){
    var i=+el.dataset.delplan, fl=(P.plans[i].files||[]).map(function(f){return f.path;});
    if(fl.length){ if(!confirm("למחוק את התכנית יחד עם "+fl.length+" קבצים?")) return; await sb.storage.from("plans").remove(fl); }
    P.plans.splice(i,1); re(); }; });
  document.querySelectorAll('[data-upl]').forEach(function(inp){ inp.onchange=async function(){
    var i=+inp.dataset.upl, f=inp.files[0]; if(!f) return;
    if(f.size>50*1024*1024){ setStat("קובץ גדול מדי (עד 50MB)",true); return; }
    setStat("מעלה קובץ…");
    var ext=(f.name.match(/\.[A-Za-z0-9]{1,8}$/)||[""])[0].toLowerCase();
    var id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now()+"-"+Math.random().toString(36).slice(2));
    var path=P.id+"/"+id+ext;
    var r=await sb.storage.from("plans").upload(path,f,{contentType:f.type||"application/octet-stream"});
    if(r.error){ setStat("העלאת הקובץ נכשלה",true); return; }
    P.plans[i].files=P.plans[i].files||[]; P.plans[i].files.push({path:path,name:"V"+(+P.plans[i].ver||1)+" · "+f.name,at:today()}); P.plans[i].updated=today(); re(); }; });
  document.querySelectorAll('[data-delfile]').forEach(function(el){ el.onclick=async function(){
    var a=el.dataset.delfile.split(":"), i=+a[0], j=+a[1], f=P.plans[i].files[j];
    if(!confirm('למחוק את הקובץ "'+f.name+'"?')) return;
    await sb.storage.from("plans").remove([f.path]); P.plans[i].files.splice(j,1); re(); }; });
  wireFiles();
  document.querySelectorAll('[data-dupl]').forEach(function(inp){ inp.onchange=async function(){
    var f=inp.files[0], internal=inp.dataset.dupl==="int"; if(!f) return;
    if(f.size>50*1024*1024){ setStat("קובץ גדול מדי (עד 50MB)",true); return; }
    setStat("מעלה קובץ…");
    var path=P.id+"/"+(internal?"internal":"docs")+"/"+newId()+fileExt(f.name);
    var r=await sb.storage.from("plans").upload(path,f,{contentType:f.type||"application/octet-stream"});
    if(r.error){ setStat("העלאת הקובץ נכשלה",true); return; }
    P.docs.push({path:path,name:f.name,at:today(),internal:internal}); re(); }; });
  document.querySelectorAll('[data-deldoc]').forEach(function(el){ el.onclick=async function(){
    var j=+el.dataset.deldoc, f=P.docs[j];
    if(!confirm('למחוק את המסמך "'+f.name+'"?')) return;
    await sb.storage.from("plans").remove([f.path]); P.docs.splice(j,1); re(); }; });
  // budget lines
  var abl=$("addBL"); if(abl) abl.onclick=function(){ P.budgetLines.push({nm:"",amount:0,paid:0,status:"offer"}); re(); };
  document.querySelectorAll('[data-bf]').forEach(function(el){ el.onchange=function(){ var k=el.dataset.bf; P.budgetLines[+el.dataset.i][k]= k==="nm"?el.value:(+el.value||0); re(); }; });
  document.querySelectorAll('[data-bstat]').forEach(function(el){ el.onclick=function(){ var l=P.budgetLines[+el.dataset.bstat]; l.status=({commit:"offer",offer:"est",est:"commit"})[l.status]||"commit"; re(); }; });
  document.querySelectorAll('[data-bshow]').forEach(function(el){ el.onchange=function(){ P.budgetLines[+el.dataset.bshow].show=el.checked; save(P); }; });
  document.querySelectorAll('[data-delbl]').forEach(function(el){ el.onclick=function(){ P.budgetLines.splice(+el.dataset.delbl,1); re(); }; });
  // tasks
  var at=$("addTask"); if(at) at.onclick=function(){ P.tasks.push({t:"",pri:"mid",due:"",done:false}); re(); };
  document.querySelectorAll('[data-tdone]').forEach(function(el){ el.onchange=function(){ P.tasks[+el.dataset.tdone].done=el.checked; re(); }; });
  document.querySelectorAll('[data-tf]').forEach(function(el){ el.onchange=function(){ P.tasks[+el.dataset.i][el.dataset.tf]=el.value; save(P); }; });
  document.querySelectorAll('[data-tpri]').forEach(function(el){ el.onclick=function(){ var t=P.tasks[+el.dataset.tpri]; t.pri=({hi:"mid",mid:"lo",lo:"hi"})[t.pri]||"mid"; re(); }; });
  document.querySelectorAll('[data-tcat]').forEach(function(el){ el.onclick=function(){ var t=P.tasks[+el.dataset.tcat]; t.cat=({calls:"plans",plans:"approvals",approvals:"calls"})[taskCat(t)]; re(); }; });
  document.querySelectorAll('[data-twait]').forEach(function(el){ el.onclick=function(){ var t=P.tasks[+el.dataset.twait]; t.wait=({"":"client",client:"supplier",supplier:""})[WAITL[t.wait]?t.wait:""]; re(); }; });
  document.querySelectorAll('[data-deltask]').forEach(function(el){ el.onclick=function(){ P.tasks.splice(+el.dataset.deltask,1); re(); }; });
  // journal
  document.querySelectorAll('[data-deljr]').forEach(function(el){ el.onclick=function(){ if(!confirm("למחוק את הרשומה מהיומן?")) return; P.journal.splice(+el.dataset.deljr,1); re(); }; });
  document.querySelectorAll('[data-pver]').forEach(function(el){ el.onchange=function(){ var p=P.plans[+el.dataset.pver], v=Math.max(1,Math.round(+el.value||1)); if(v!==(+p.ver||1)){ p.ver=v; p.approved=false; p.updated=today(); } re(); }; });
  document.querySelectorAll('[data-pupd]').forEach(function(el){ el.onchange=function(){ P.plans[+el.dataset.pupd].updated=el.value; save(P); }; });
  document.querySelectorAll('[data-pappr]').forEach(function(el){ el.onchange=function(){ var p=P.plans[+el.dataset.pappr]; p.approved=el.checked; if(el.checked&&!p.updated) p.updated=today(); re(); }; });
  wireFfe(P);
  wireJournal(P);
  document.querySelectorAll('[data-pfield]').forEach(function(el){ el.onchange=function(){ P.plans[+el.dataset.i][el.dataset.pfield]=el.value; save(P); }; });
}
