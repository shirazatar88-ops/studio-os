/* סטודיו שירז עטר · הצעות מחיר: רשימה, עריכה, הפקת PDF, מעקב סטטוס ופתיחת פרויקט מהצעה שאושרה */
var QS={draft:"טיוטה",sent:"נשלחה",approved:"אושרה",rejected:"נדחתה"}, QC={draft:"todo",sent:"wait",approved:"ok",rejected:"no"};
var Q={list:[],edit:null,defaults:null,timer:null};
function qBlank(){
  var d=Q.defaults||{};
  return { background:"", chapters:[{title:"",items:[],fee:0}],
    visits:d.visits!=null?d.visits:3, visitsText:d.visitsText||"אפיון ומדידה, הצגת קונספט, ביקורת ביצוע", extraVisit:d.extraVisit!=null?d.extraVisit:850,
    note:d.note||"שכר הטרחה הוא עבור התכנון והליווי בלבד. עלויות הביצוע — נגרות, חיפויים, ריהוט ותשלומים לספקים — הן בנוסף ומשולמות ישירות לספקים.",
    exclusions:(d.exclusions||["ביצוע, חומרים, ריהוט ותשלומים לספקים","היתרי בנייה או טיפול מול רשויות","פיקוח יומי באתר"]).slice(),
    milestones:JSON.parse(JSON.stringify(d.milestones||[{title:"מקדמה — בחתימה",pct:40},{title:"מסירת קונספט ופלטת חומרים",pct:30},{title:"מסירת תוכניות ביצוע ופרישות",pct:30}])),
    timeline:JSON.parse(JSON.stringify(d.timeline||[{stage:"אפיון ומדידה",dur:"שבוע 1"},{stage:"קונספט ופלטת חומרים",dur:"שבועות 2–3"},{stage:"תוכניות ביצוע ופרישות",dur:"שבועות 4–6"},{stage:"ליווי ביצוע",dur:"לאורך הביצוע"}])),
    required:(d.required||["מידות החללים או תוכנית, אם קיימת","אישור ההצעה וחתימה"]).slice(), footer:d.footer||"" };
}
function qData(q){ var b=qBlank(), d=q.data||{}; Object.keys(b).forEach(function(k){ if(d[k]===undefined||d[k]===null) d[k]=b[k]; }); q.data=d; return d; }
function qTotals(q){
  var d=q.data||{}, sum=(d.chapters||[]).reduce(function(a,c){return a+(+c.fee||0);},0);
  var base=(+q.bundle_price>0)?+q.bundle_price:sum, vat=Math.round(base*(+q.vat_pct||0)/100);
  return {sum:sum, base:base, vat:vat, total:base+vat};
}
function qLines(v){ return String(v||"").split("\n").map(function(s){return s.trim();}).filter(Boolean); }
async function renderQuotes(){
  var body=$("tabBody"); if(!body) return; body.innerHTML='<div class="hint">טוען…</div>';
  var res=await Promise.all([sb.from("quotes").select("*").order("number",{ascending:false}), sb.from("studio_settings").select("value").eq("key","quote_defaults").maybeSingle()]);
  if(S.tab!=="quotes"||!$("tabBody")) return;
  Q.list=res[0].error?[]:(res[0].data||[]); Q.defaults=(res[1].data&&res[1].data.value)||null;
  if(Q.edit){ var cur=Q.list.filter(function(x){return x.id===Q.edit.id;})[0]; if(cur){ Q.edit=cur; drawQuoteEditor(); return; } Q.edit=null; }
  drawQuoteList();
}
function drawQuoteList(){
  var body=$("tabBody"), L=Q.list, open=0, appr=0;
  L.forEach(function(q){ var t=qTotals(q).total; if(q.status==="sent") open+=t; if(q.status==="approved") appr+=t; });
  var h='<div class="sectitle">הצעות מחיר<button class="btn primary sm" id="qNew">+ הצעה חדשה</button></div>'+
    '<div class="grid" style="margin-bottom:14px"><div class="card"><div class="kpi">'+money(open)+'</div><div class="klabel">ממתינות לתשובה · '+L.filter(function(q){return q.status==="sent";}).length+' הצעות · כולל מע״מ</div></div>'+
    '<div class="card"><div class="kpi">'+money(appr)+'</div><div class="klabel">אושרו · '+L.filter(function(q){return q.status==="approved";}).length+' הצעות · כולל מע״מ</div></div>'+
    '<div class="card"><div class="kpi">'+L.filter(function(q){return q.status==="draft";}).length+'</div><div class="klabel">טיוטות</div></div></div><div class="card">';
  if(!L.length) h+='<div class="hint" style="margin:0">עדיין אין הצעות מחיר. לחיצה על ״+ הצעה חדשה״ פותחת הצעה לפי התבנית הקבועה שלך.</div>';
  else {
    h+='<table class="wide"><tr><th>מס׳</th><th>תאריך</th><th>לקוח/ה</th><th>הנכס</th><th>לפני מע״מ</th><th>כולל מע״מ</th><th>סטטוס</th><th>פעולות</th></tr>';
    L.forEach(function(q){ var t=qTotals(q), P=byId(q.project_id);
      h+='<tr><td>'+q.number+'</td><td style="white-space:nowrap">'+esc(fmtDate(q.quote_date))+'</td><td><b>'+esc(q.client_name||"—")+'</b></td><td>'+esc(q.property)+(P?'<div class="hint" style="margin:0">פרויקט: '+esc(P.name)+'</div>':'')+'</td>'+
        '<td>'+money(t.base)+'</td><td><b>'+money(t.total)+'</b></td>'+
        '<td><select class="ipt tag '+QC[q.status]+'" aria-label="סטטוס" data-qstat="'+q.id+'">'+Object.keys(QS).map(function(k){return '<option value="'+k+'"'+(k===q.status?' selected':'')+'>'+QS[k]+'</option>';}).join("")+'</select></td>'+
        '<td style="white-space:nowrap"><button class="btn ghost sm" data-qedit="'+q.id+'">עריכה</button> <button class="btn ghost sm" data-qpdf="'+q.id+'">PDF</button> <button class="btn ghost sm" data-qdup="'+q.id+'">שכפול</button> <button class="delx" aria-label="מחיקה" data-qdel="'+q.id+'">×</button></td></tr>'; });
    h+='</table>';
  }
  body.innerHTML=h+'</div>';
  function find(id){ return Q.list.filter(function(x){return x.id===id;})[0]; }
  $("qNew").onclick=async function(){ this.disabled=true;
    var r=await sb.from("quotes").insert({data:qBlank()}).select().single(); if(r.error){ this.disabled=false; return; }
    Q.list.unshift(r.data); Q.edit=r.data; drawQuoteEditor(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-qedit]').forEach(function(el){ el.onclick=function(){ Q.edit=find(el.dataset.qedit); drawQuoteEditor(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-qpdf]').forEach(function(el){ el.onclick=function(){ printQuote(find(el.dataset.qpdf)); }; });
  document.querySelectorAll('[data-qstat]').forEach(function(el){ el.onchange=async function(){ var q=find(el.dataset.qstat); await qSetStatus(q,el.value); drawQuoteList(); }; });
  document.querySelectorAll('[data-qdup]').forEach(function(el){ el.onclick=async function(){ var q=find(el.dataset.qdup);
    var r=await sb.from("quotes").insert({client_name:q.client_name,client_phone:q.client_phone,client_email:q.client_email,property:q.property,title:q.title,valid_days:q.valid_days,vat_pct:q.vat_pct,bundle_price:q.bundle_price,data:q.data}).select().single();
    if(!r.error){ Q.list.unshift(r.data); Q.edit=r.data; drawQuoteEditor(); window.scrollTo(0,0); } }; });
  document.querySelectorAll('[data-qdel]').forEach(function(el){ el.onclick=async function(){ var q=find(el.dataset.qdel);
    if(!confirm("למחוק את הצעה מס׳ "+q.number+(q.client_name?" ("+q.client_name+")":"")+"? אי אפשר לשחזר.")) return;
    var r=await sb.from("quotes").delete().eq("id",q.id); if(!r.error){ Q.list=Q.list.filter(function(x){return x.id!==q.id;}); drawQuoteList(); } }; });
}
async function qSetStatus(q,st){
  var u={status:st}; if(st==="sent"&&!q.sent_on) u.sent_on=today(); if(st==="approved"||st==="rejected") u.decided_on=today();
  var r=await sb.from("quotes").update(u).eq("id",q.id); if(!r.error) Object.keys(u).forEach(function(k){ q[k]=u[k]; });
}
function qSaveSoon(){ var e=$("qStat"); if(e){ e.textContent="שומר…"; e.style.color="var(--muted)"; } clearTimeout(Q.timer); Q.timer=setTimeout(qSaveNow,700); }
async function qSaveNow(){
  clearTimeout(Q.timer); var q=Q.edit; if(!q) return;
  var r=await sb.from("quotes").update({project_id:q.project_id||null,client_name:q.client_name,client_phone:q.client_phone,client_email:q.client_email,property:q.property,title:q.title,
    quote_date:q.quote_date,valid_days:+q.valid_days||14,vat_pct:+q.vat_pct||0,bundle_price:(+q.bundle_price>0)?+q.bundle_price:null,data:q.data}).eq("id",q.id);
  var e=$("qStat"); if(e){ e.textContent=r.error?"שגיאת שמירה — בדקי חיבור":"נשמר ✓"; e.style.color=r.error?"var(--bad)":"var(--muted)"; }
}
function drawQuoteEditor(){
  var q=Q.edit, d=qData(q), body=$("tabBody");
  function fld(label,html,w){ return '<label class="fld qf" style="flex:1 1 '+(w||200)+'px"><span class="klabel">'+label+'</span>'+html+'</label>'; }
  function inp(k,type,extra){ return '<input class="ipt" type="'+(type||"text")+'" data-q="'+k+'" value="'+esc(q[k]==null?"":q[k])+'" '+(extra||"")+'>'; }
  var popts='<option value="">— ללא (ליד / לקוח חדש) —</option>'+S.projects.map(function(p){ return '<option value="'+esc(p.id)+'"'+(p.id===q.project_id?' selected':'')+'>'+esc(p.name)+'</option>'; }).join("");
  var h='<div class="sectitle">הצעת מחיר מס׳ '+q.number+' <span class="tag ro '+QC[q.status]+'">'+QS[q.status]+'</span><span class="savestat" id="qStat" style="margin-inline-start:auto"></span>'+
    '<button class="btn ghost sm" id="qBack">← לכל ההצעות</button><button class="btn primary sm" id="qPdf">הפקת PDF / הדפסה</button></div>'+
    '<div class="card"><h3>פרטי ההצעה</h3><div class="qrow" style="flex-wrap:wrap;gap:10px">'+
      fld("לכבוד (שם הלקוח/ה)",inp("client_name"))+fld("הנכס / הפרויקט",inp("property"),260)+fld("טלפון",inp("client_phone","tel",'dir="ltr"'),140)+fld("אימייל",inp("client_email","email",'dir="ltr"'),200)+
      fld("תאריך",inp("quote_date","date"),140)+fld("תוקף (ימים)",inp("valid_days","number",'min="1"'),100)+fld("כותרת המסמך",inp("title"),300)+fld("שיוך לפרויקט קיים",'<select class="ipt" data-q="project_id">'+popts+'</select>',220)+
    '</div><label class="fld qf" style="margin-top:10px"><span class="klabel">רקע (פסקת פתיחה)</span><textarea class="ipt" rows="3" data-qd="background">'+esc(d.background)+'</textarea></label></div>'+
    '<div class="card"><h3>פרקי העבודה ושכר הטרחה</h3><div id="qChapters"></div><button class="btn ghost sm" id="qAddCh">+ פרק</button>'+
      '<div class="qrow" style="flex-wrap:wrap;gap:10px;margin-top:14px">'+fld("מחיר חבילה לכל הפרקים יחד (לא חובה)",inp("bundle_price","number",'min="0" placeholder="ריק = סכום הפרקים"'),240)+fld("מע״מ %",inp("vat_pct","number",'min="0" step="0.5"'),100)+'</div>'+
      '<div id="qTotals" style="margin-top:12px"></div></div>'+
    '<div class="card"><h3>אבני דרך לתשלום</h3><div id="qMiles"></div><button class="btn ghost sm" id="qAddMs">+ אבן דרך</button></div>'+
    '<div class="card"><h3>לוח זמנים משוער</h3><div id="qTime"></div><button class="btn ghost sm" id="qAddTl">+ שלב</button></div>'+
    '<div class="card"><h3>תנאים</h3><div class="qrow" style="flex-wrap:wrap;gap:10px">'+
      '<label class="fld qf" style="flex:0 0 120px"><span class="klabel">ביקורים כלולים</span><input class="ipt" type="number" min="0" data-qd="visits" value="'+esc(d.visits)+'"></label>'+
      '<label class="fld qf" style="flex:1 1 260px"><span class="klabel">פירוט הביקורים</span><input class="ipt" data-qd="visitsText" value="'+esc(d.visitsText)+'"></label>'+
      '<label class="fld qf" style="flex:0 0 150px"><span class="klabel">ביקור נוסף (₪)</span><input class="ipt" type="number" min="0" data-qd="extraVisit" value="'+esc(d.extraVisit)+'"></label></div>'+
      '<label class="fld qf" style="margin-top:10px"><span class="klabel">הבהרה (מופיעה מתחת לסיכום)</span><textarea class="ipt" rows="2" data-qd="note">'+esc(d.note)+'</textarea></label>'+
      '<label class="fld qf" style="margin-top:10px"><span class="klabel">מה לא כלול — שורה לכל סעיף</span><textarea class="ipt" rows="4" data-qdl="exclusions">'+esc((d.exclusions||[]).join("\n"))+'</textarea></label>'+
      '<label class="fld qf" style="margin-top:10px"><span class="klabel">מה נדרש מהלקוח — שורה לכל סעיף</span><textarea class="ipt" rows="3" data-qdl="required">'+esc((d.required||[]).join("\n"))+'</textarea></label>'+
      '<label class="fld qf" style="margin-top:10px"><span class="klabel">חתימה ופרטי קשר בתחתית המסמך</span><textarea class="ipt" rows="2" data-qd="footer">'+esc(d.footer)+'</textarea></label>'+
      '<div style="margin-top:10px"><button class="btn ghost sm" id="qDef">שמירת התנאים, אבני הדרך ולוח הזמנים כברירת מחדל להצעות הבאות</button> <span class="hint" id="qDefMsg"></span></div></div>'+
    '<div class="card"><h3>סטטוס והמשך</h3><div class="qrow" style="flex-wrap:wrap;gap:8px;align-items:center">'+
      Object.keys(QS).map(function(k){ return '<button class="btn '+(q.status===k?'primary':'ghost')+' sm" data-qset="'+k+'">'+QS[k]+'</button>'; }).join("")+
      (q.sent_on?'<span class="hint" style="margin:0">נשלחה '+esc(fmtDate(q.sent_on))+'</span>':'')+(q.decided_on?'<span class="hint" style="margin:0">הוחלט '+esc(fmtDate(q.decided_on))+'</span>':'')+'</div>'+
      (q.status==="approved"?'<div style="margin-top:12px"><button class="btn primary sm" id="qToProj">'+(q.project_id?'העברת אבני הדרך לשלבי התשלום של הפרויקט':'פתיחת פרויקט חדש מההצעה')+'</button> <span class="hint" id="qProjMsg"></span></div>':
        '<div class="hint" style="margin:10px 0 0">כשההצעה מסומנת ״אושרה״ אפשר לפתוח ממנה פרויקט ולהעביר את אבני הדרך לשלבי התשלום שלו.</div>')+'</div>';
  body.innerHTML=h;
  function totals(){ var t=qTotals(q), bundle=+q.bundle_price>0;
    $("qTotals").innerHTML='<table><tr><td>סה״כ הפרקים</td><td>'+money(t.sum)+'</td></tr>'+(bundle?'<tr><td><b>מחיר חבילה</b></td><td><b>'+money(t.base)+'</b></td></tr>':'')+
      '<tr><td>מע״מ '+(+q.vat_pct||0)+'%</td><td>'+money(t.vat)+'</td></tr><tr><td><b>סה״כ לתשלום</b></td><td><b>'+money(t.total)+'</b></td></tr></table>';
    drawMiles(true); }
  function drawCh(){
    $("qChapters").innerHTML=d.chapters.map(function(c,i){ return '<div class="jentry" style="margin-bottom:10px"><div class="qrow" style="flex-wrap:wrap;gap:10px;align-items:flex-end">'+
      '<label class="fld qf" style="flex:1 1 240px"><span class="klabel">פרק '+(i+1)+' — כותרת</span><input class="ipt" data-ch="'+i+'" data-k="title" value="'+esc(c.title)+'"></label>'+
      '<label class="fld qf" style="flex:0 0 150px"><span class="klabel">שכר טרחה (₪)</span><input class="ipt" type="number" min="0" data-ch="'+i+'" data-k="fee" value="'+esc(c.fee||"")+'"></label>'+
      '<button class="delx" aria-label="מחיקת פרק" data-chdel="'+i+'">×</button></div>'+
      '<label class="fld qf" style="margin-top:8px"><span class="klabel">כולל — שורה לכל סעיף</span><textarea class="ipt" rows="4" data-ch="'+i+'" data-k="items">'+esc((c.items||[]).join("\n"))+'</textarea></label></div>'; }).join("");
    document.querySelectorAll('[data-ch]').forEach(function(el){ el.oninput=function(){ var c=d.chapters[+el.dataset.ch], k=el.dataset.k; c[k]=k==="items"?qLines(el.value):(k==="fee"?(+el.value||0):el.value); if(k==="fee") totals(); qSaveSoon(); }; });
    document.querySelectorAll('[data-chdel]').forEach(function(el){ el.onclick=function(){ d.chapters.splice(+el.dataset.chdel,1); drawCh(); totals(); qSaveSoon(); }; });
  }
  function drawMiles(onlyAmounts){
    var t=qTotals(q), pct=d.milestones.reduce(function(a,m){return a+(+m.pct||0);},0);
    if(onlyAmounts){ d.milestones.forEach(function(m,i){ var a=$("qMsA"+i); if(a) a.textContent=money(Math.round(t.base*(+m.pct||0)/100))+" · כולל מע״מ "+money(Math.round(t.total*(+m.pct||0)/100)); });
      var w=$("qMsW"); if(w) w.textContent=pct===100?"":"סך האחוזים "+pct+"% — צריך להיות 100%"; return; }
    $("qMiles").innerHTML=d.milestones.map(function(m,i){ return '<div class="qrow" style="flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">'+
      '<input class="ipt" style="flex:1 1 240px" aria-label="שלב" data-ms="'+i+'" data-k="title" value="'+esc(m.title)+'"><input class="ipt" style="flex:0 0 80px" type="number" min="0" max="100" aria-label="אחוז" data-ms="'+i+'" data-k="pct" value="'+esc(m.pct)+'"><span>%</span>'+
      '<span class="hint" style="margin:0;flex:1 1 200px" id="qMsA'+i+'"></span><button class="delx" aria-label="מחיקה" data-msdel="'+i+'">×</button></div>'; }).join("")+'<div class="hint" id="qMsW" style="color:var(--bad)"></div>';
    document.querySelectorAll('[data-ms]').forEach(function(el){ el.oninput=function(){ var m=d.milestones[+el.dataset.ms]; m[el.dataset.k]=el.dataset.k==="pct"?(+el.value||0):el.value; drawMiles(true); qSaveSoon(); }; });
    document.querySelectorAll('[data-msdel]').forEach(function(el){ el.onclick=function(){ d.milestones.splice(+el.dataset.msdel,1); drawMiles(); qSaveSoon(); }; });
    drawMiles(true);
  }
  function drawTl(){
    $("qTime").innerHTML=d.timeline.map(function(m,i){ return '<div class="qrow" style="flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">'+
      '<input class="ipt" style="flex:1 1 240px" aria-label="שלב" data-tl="'+i+'" data-k="stage" value="'+esc(m.stage)+'"><input class="ipt" style="flex:1 1 160px" aria-label="משך" data-tl="'+i+'" data-k="dur" value="'+esc(m.dur)+'">'+
      '<button class="delx" aria-label="מחיקה" data-tldel="'+i+'">×</button></div>'; }).join("");
    document.querySelectorAll('[data-tl]').forEach(function(el){ el.oninput=function(){ d.timeline[+el.dataset.tl][el.dataset.k]=el.value; qSaveSoon(); }; });
    document.querySelectorAll('[data-tldel]').forEach(function(el){ el.onclick=function(){ d.timeline.splice(+el.dataset.tldel,1); drawTl(); qSaveSoon(); }; });
  }
  drawCh(); drawMiles(); drawTl(); totals();
  document.querySelectorAll('[data-q]').forEach(function(el){ var f=function(){ var k=el.dataset.q; q[k]=(k==="client_email")?cleanEmail(el.value):el.value; if(k==="project_id"&&!el.value) q[k]=null; if(k==="bundle_price"||k==="vat_pct") totals(); qSaveSoon(); }; el.oninput=f; el.onchange=f; });
  document.querySelectorAll('[data-qd]').forEach(function(el){ el.oninput=function(){ var k=el.dataset.qd; d[k]=el.type==="number"?(+el.value||0):el.value; qSaveSoon(); }; });
  document.querySelectorAll('[data-qdl]').forEach(function(el){ el.oninput=function(){ d[el.dataset.qdl]=qLines(el.value); qSaveSoon(); }; });
  $("qAddCh").onclick=function(){ d.chapters.push({title:"",items:[],fee:0}); drawCh(); qSaveSoon(); };
  $("qAddMs").onclick=function(){ d.milestones.push({title:"",pct:0}); drawMiles(); qSaveSoon(); };
  $("qAddTl").onclick=function(){ d.timeline.push({stage:"",dur:""}); drawTl(); qSaveSoon(); };
  $("qBack").onclick=async function(){ await qSaveNow(); Q.edit=null; drawQuoteList(); window.scrollTo(0,0); };
  $("qPdf").onclick=async function(){ var w=window.open("about:blank","_blank"); await qSaveNow(); printQuote(q,w); };
  $("qDef").onclick=async function(){ var v={visits:d.visits,visitsText:d.visitsText,extraVisit:d.extraVisit,note:d.note,exclusions:d.exclusions,milestones:d.milestones,timeline:d.timeline,required:d.required,footer:d.footer};
    var r=await sb.from("studio_settings").upsert({key:"quote_defaults",value:v}); if(!r.error) Q.defaults=v; $("qDefMsg").textContent=r.error?"לא נשמר — נסי שוב":"נשמר כברירת מחדל ✓"; };
  document.querySelectorAll('[data-qset]').forEach(function(el){ el.onclick=async function(){ await qSaveNow(); await qSetStatus(q,el.dataset.qset); var y=window.scrollY; drawQuoteEditor(); window.scrollTo(0,y); }; });
  var tp=$("qToProj"); if(tp) tp.onclick=async function(){
    tp.disabled=true; await qSaveNow(); var t=qTotals(q), msg=$("qProjMsg");
    var pays=d.milestones.map(function(m){ return {title:m.title,amount:Math.round(t.total*(+m.pct||0)/100),due:"",paid:false}; });
    var P=byId(q.project_id);
    if(!P){
      var r=await sb.from("projects").insert({name:q.property||q.client_name||"פרויקט חדש",client_name:q.client_name||"",category:"כללי",client_email:q.client_email||null,data:{vis:{}}}).select().single();
      if(r.error){ tp.disabled=false; msg.textContent="לא נפתח פרויקט — נסי שוב"; return; }
      P=fromRow(r.data); P.budgetLines=[]; P.stages=defaultStages(); P.payments=pays; S.projects.push(P); save(P); await flush();
      q.project_id=P.id; await qSaveNow(); msg.textContent="נפתח פרויקט ״"+P.name+"״ עם "+pays.length+" שלבי תשלום ✓";
    } else {
      if(P.payments.length && !confirm("בפרויקט ״"+P.name+"״ כבר יש "+P.payments.length+" שלבי תשלום. להחליף אותם באבני הדרך מההצעה?")){ tp.disabled=false; return; }
      P.payments=pays; save(P); await flush(); msg.textContent="שלבי התשלום בפרויקט ״"+P.name+"״ עודכנו ✓ (סכומים כולל מע״מ)";
    }
    tp.disabled=false;
  };
}
/* ===== the printed / PDF document ===== */
function printQuote(q,w){
  var d=qData(q), t=qTotals(q), bundle=+q.bundle_price>0;
  w=w||window.open("about:blank","_blank"); if(!w){ alert("הדפדפן חסם את פתיחת החלון. יש לאשר חלונות קופצים לאתר."); return; }
  function ul(a){ return a&&a.length?'<ul>'+a.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul>':''; }
  var valid=""; if(q.quote_date){ var dt=new Date(q.quote_date+"T00:00:00"); dt.setDate(dt.getDate()+(+q.valid_days||14)); valid=("0"+dt.getDate()).slice(-2)+"/"+("0"+(dt.getMonth()+1)).slice(-2)+"/"+dt.getFullYear(); }
  var h='<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>הצעת מחיר '+q.number+(q.client_name?" - "+esc(q.client_name):"")+'</title><style>'+
    '@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}body{font-family:"Segoe UI","Assistant",Arial,sans-serif;color:#2b2824;line-height:1.55;margin:0;background:#f4f1ec;font-size:11pt}'+
    '.page{background:#fff;max-width:800px;margin:20px auto;padding:38px 44px}.brand{letter-spacing:.32em;color:#7d6040;font-weight:700;font-size:10pt;text-align:center}.sub{text-align:center;color:#6b6457;font-size:9pt;margin-bottom:22px}'+
    'h1{font-size:19pt;margin:0 0 14px;font-weight:600;border-bottom:2px solid #b0906a;padding-bottom:10px}h2{font-size:12.5pt;color:#7d6040;margin:22px 0 6px;break-after:avoid}.meta{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;margin-bottom:8px}.meta b{color:#6b6457;font-weight:600}'+
    'ul{margin:4px 0 6px;padding-inline-start:20px}li{margin:2px 0}.fee{font-weight:700;margin-top:4px}.ch{break-inside:avoid;border-inline-start:3px solid #e6e0d6;padding-inline-start:14px;margin-bottom:12px}'+
    'table{width:100%;border-collapse:collapse;margin:6px 0;break-inside:avoid}th,td{text-align:right;padding:7px 9px;border-bottom:1px solid #e6e0d6}th{background:#f0ebe2;font-weight:600;font-size:10pt}td.n,th.n{text-align:left;white-space:nowrap}tr.tot td{font-weight:700;border-top:2px solid #b0906a;font-size:12pt}'+
    '.note{background:#f0ebe2;padding:10px 14px;border-radius:6px;margin:10px 0;font-size:10pt;break-inside:avoid}.sign{display:flex;gap:40px;margin-top:38px;break-inside:avoid}.sign div{flex:1;border-top:1px solid #2b2824;padding-top:6px;font-size:10pt;color:#6b6457}'+
    '.foot{margin-top:26px;text-align:center;color:#6b6457;font-size:9.5pt;white-space:pre-line}.bar{text-align:center;margin:14px}.bar button{font:inherit;padding:10px 22px;border:0;border-radius:8px;background:#7d6040;color:#fff;cursor:pointer}'+
    '@media print{body{background:#fff}.page{margin:0;padding:0;max-width:none}.bar{display:none}}</style></head><body>'+
    '<div class="bar"><button onclick="window.print()">שמירה כ-PDF / הדפסה</button></div><div class="page">'+
    '<div class="brand">SHIRAZ ATAR · STUDIO</div><div class="sub">אדריכלות ועיצוב פנים</div><h1>'+esc(q.title||"הצעת מחיר")+'</h1><div class="meta">'+
    (q.client_name?'<b>לכבוד</b><span>'+esc(q.client_name)+'</span>':'')+(q.property?'<b>הנכס</b><span>'+esc(q.property)+'</span>':'')+'<b>תאריך</b><span>'+esc(fmtDate(q.quote_date))+'</span><b>מס׳ הצעה</b><span>'+q.number+'</span></div>';
  if(d.background) h+='<h2>רקע</h2><div style="white-space:pre-line">'+esc(d.background)+'</div>';
  var chs=(d.chapters||[]).filter(function(c){return c.title||(+c.fee)||(c.items||[]).length;});
  chs.forEach(function(c,i){ h+='<div class="ch"><h2 style="margin-top:14px">'+(chs.length>1?'פרק '+(i+1)+' — ':'')+esc(c.title)+'</h2>'+((c.items||[]).length?'<div><b>כולל:</b></div>'+ul(c.items):'')+(chs.length>1&&+c.fee?'<div class="fee">שכר טרחה: '+money(c.fee)+'</div>':'')+'</div>'; });
  h+='<h2>סיכום</h2><table>'+(chs.length>1?'<tr><th>פרק</th><th class="n">שכר טרחה</th></tr>'+chs.map(function(c){return '<tr><td>'+esc(c.title)+'</td><td class="n">'+money(c.fee)+'</td></tr>';}).join(""):'')+
    (bundle&&chs.length>1?'<tr><td>סה״כ בנפרד</td><td class="n">'+money(t.sum)+'</td></tr><tr><td><b>מחיר לכל הפרקים יחד</b></td><td class="n"><b>'+money(t.base)+'</b></td></tr>':'<tr><td><b>שכר טרחה</b></td><td class="n"><b>'+money(t.base)+'</b></td></tr>')+
    '<tr><td>מע״מ '+(+q.vat_pct||0)+'%</td><td class="n">'+money(t.vat)+'</td></tr><tr class="tot"><td>סה״כ לתשלום</td><td class="n">'+money(t.total)+'</td></tr></table>';
  if(d.note) h+='<div class="note"><b>הבהרה:</b> '+esc(d.note)+'</div>';
  if(+d.visits) h+='<h2>ביקורים באתר</h2><div><b>'+(+d.visits)+' ביקורים כלולים</b> במחיר'+(d.visitsText?': '+esc(d.visitsText):'')+'.'+(+d.extraVisit?' ביקור נוסף מעבר לכך — '+money(d.extraVisit)+'.':'')+'</div>';
  if((d.exclusions||[]).length) h+='<h2>מה לא כלול</h2>'+ul(d.exclusions);
  var ms=(d.milestones||[]).filter(function(m){return m.title||+m.pct;});
  if(ms.length) h+='<h2>אבני דרך לתשלום</h2><table><tr><th>שלב</th><th class="n">%</th><th class="n">לפני מע״מ</th><th class="n">כולל מע״מ</th></tr>'+ms.map(function(m){ return '<tr><td>'+esc(m.title)+'</td><td class="n">'+(+m.pct||0)+'%</td><td class="n">'+money(Math.round(t.base*(+m.pct||0)/100))+'</td><td class="n">'+money(Math.round(t.total*(+m.pct||0)/100))+'</td></tr>'; }).join("")+'</table>';
  var tl=(d.timeline||[]).filter(function(m){return m.stage;});
  if(tl.length) h+='<h2>לוח זמנים משוער</h2><table><tr><th>שלב</th><th>משך</th></tr>'+tl.map(function(m){ return '<tr><td>'+esc(m.stage)+'</td><td>'+esc(m.dur)+'</td></tr>'; }).join("")+'</table>';
  if((d.required||[]).length) h+='<h2>מה נדרש ממך</h2>'+ul(d.required);
  h+='<div class="note" style="text-align:center"><b>תוקף ההצעה: '+(+q.valid_days||14)+' יום'+(valid?' (עד '+valid+')':'')+'.</b></div>'+
    '<div class="sign"><div>חתימת הלקוח/ה</div><div>תאריך</div><div>שירז עטר · אדריכלות ועיצוב פנים</div></div>'+(d.footer?'<div class="foot">'+esc(d.footer)+'</div>':'')+'</div></body></html>';
  w.document.open(); w.document.write(h); w.document.close();
}
