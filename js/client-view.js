/* סטודיו שירז עטר · תצוגת הלקוח */
var VIS=[["fee","שלבי תשלום (שכר הטרחה: מה שולם ומה ממתין)"],["payments","תשלומים לקבלן ולספקים (רק שורות שסומנו \"הצג ללקוח\")"],["shopping","ימי רכישות שנותרו"],["suppliers","ספקים (רק מי שסומן גלוי ללקוח)"],["plans","תוכניות עבודה וקבצים"],["ffe","רכישות ששולמו (רק פריטים שסומנו ״שולם ע״י הלקוח״)"],["docs","מסמכי הפרויקט (שסומנו ללקוח)"],["uploads","העלאת קבלות, הצעות מחיר ומסמכים"],["chat","הודעות (צ'אט)"]];
function visHtml(P){
  var V=P.vis||{};
  return VIS.map(function(v){ var on=V[v[0]]!==false;
    return '<div class="visrow"><span>'+v[1]+'</span><button class="switch'+(on?' on':'')+'" role="switch" aria-checked="'+(on?'true':'false')+'" aria-label="'+esc(v[1])+'" data-vis="'+v[0]+'"><span class="knob" aria-hidden="true"></span>'+(on?'מוצג':'מוסתר')+'</button></div>';
  }).join("");
}
// what the server would hand the client for this project (used by the designer's "client view" switch)
function viewOf(P){
  var C=JSON.parse(JSON.stringify(P)), V=C.vis||{};
  C.tasks=[]; C.journal=[]; C.budgetLines=[];
  C.ffe=(V.ffe===false)?[]:(C.ffe||[]).filter(function(x){ return x.paid===true; }).map(function(x){ delete x.note; return x; });
  C.suppliers=C.suppliers.filter(supVisible).map(function(x){ delete x.note; delete x.show; return x; });
  C.docs=C.docs.filter(function(d){ return !d.internal; });
  if(V.fee===false) C.payments=[]; else C.payments=C.payments.map(function(x){ return {title:x.title,amount:x.amount,paid:x.paid}; });
  C.clientBudget=(V.payments===false)?[]:P.budgetLines.filter(function(l){return l.show;}).map(function(l){return {nm:l.nm,amount:l.amount,paid:l.paid};});
  if(V.suppliers===false) C.suppliers=[];
  if(V.plans===false) C.plans=[];
  if(V.docs===false) C.docs=[];
  if(V.shopping===false) C.shoppingDeadline="";
  return C;
}
function renderClient(P, preview){
  var m=$("main"), V=P.vis||{};
  function can(k){ return V[k]!==false; }
  var dl=can("shopping")?daysLeft(P.shoppingDeadline):null;
  var closed=P.suppliers.filter(function(s){return s.status==="ok";}).length;
  var CB=P.clientBudget||[];
  var next=P.stages.filter(function(s){return (+s.pct||0)<100;})[0];
  var h='';
  if(preview) h+='<div class="pvbanner" role="status">תצוגת לקוח — כך הלקוח רואה את הפרויקט. כבי את המתג למעלה כדי לחזור למסך המלא שלך.</div>';
  h+='<div class="grid">';
  h+='<div class="card"><h3>התקדמות הפרויקט</h3><div class="kpi">'+overall(P)+'<small>%</small></div><div class="bar" style="margin-top:10px"><i style="width:'+overall(P)+'%"></i></div><div class="klabel">'+(next?'שלב נוכחי: '+esc(next.nm):'כל השלבים הושלמו')+'</div></div>';
  if(dl!=null) h+='<div class="card"><h3>ימי רכישות שנותרו</h3><div class="kpi">'+dl+' <small>ימים</small></div><div class="klabel">לסיום שלב הרכש</div></div>';
  if(can("suppliers")&&P.suppliers.length) h+='<div class="card"><h3>אנשי מקצוע בפרויקט</h3><div class="kpi">'+P.suppliers.length+'</div><div class="klabel">ספקים ובעלי מקצוע שנסגרו</div></div>';
  h+='</div>';
  h+='<div class="sectitle">שלבי הפרויקט</div><div class="card">'+stagesHtml(P,false)+'</div>';
  var feeTot=P.payments.reduce(function(a,b){return a+(+b.amount||0);},0);
  if(can("fee")&&feeTot>0) h+='<div class="sectitle">שלבי תשלום</div><div class="card">'+paymentsTable(P,false)+'</div>';
  if(can("payments")&&CB.length){
    var ta=0,tp=0, t='<table><tr><th>פריט</th><th>סכום כולל מע״מ</th><th>שולם</th><th>יתרה</th></tr>';
    CB.forEach(function(l){ var a=+l.amount||0,p=+l.paid||0; ta+=a; tp+=p; t+='<tr><td>'+esc(l.nm)+'</td><td class="money">'+money(a)+'</td><td class="money">'+money(p)+'</td><td class="money">'+money(a-p)+'</td></tr>'; });
    t+='<tr style="font-weight:800"><td>סה״כ</td><td class="money">'+money(ta)+'</td><td class="money">'+money(tp)+'</td><td class="money">'+money(ta-tp)+'</td></tr></table>';
    h+='<div class="sectitle">תשלומים לקבלן ולספקים</div><div class="card">'+t+'</div>';
  }
  if(can("suppliers")&&P.suppliers.length) h+='<div class="sectitle">ספקים ובעלי מקצוע</div><div class="card">'+suppliersTable(P,false)+'</div>';
  if(can("plans")&&P.plans.length) h+='<div class="sectitle">תוכניות עבודה</div><div class="card">'+plansTable(P,false)+'</div>';
  if(can("ffe")&&P.ffe&&P.ffe.length) h+='<div class="sectitle">רכישות ששולמו</div><div class="card">'+ffeTable(P,false)+'</div>';
  if(can("docs")&&P.docs.length) h+='<div class="sectitle">מסמכי הפרויקט</div><div class="card">'+docsHtml(P,false)+'</div>';
  if(can("uploads")) h+='<div class="sectitle">המסמכים שלי · קבלות והצעות מחיר</div><div class="card">'+clientFilesBox()+'</div>';
  if(can("chat")) h+='<div class="sectitle">הודעות · שאלות למעצבת</div><div class="card">'+chatBox()+'</div>';
  h+='<div class="foot">מערכת ניהול הפרויקט · '+esc(P.designer)+'</div>';
  m.innerHTML=h;
  wireFiles();
  if(can("chat")) wireChat(P);
  buildNav();
  if(can("uploads")) wireClientFiles(P);
}
