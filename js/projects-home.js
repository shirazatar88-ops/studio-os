/* סטודיו שירז עטר · מסך הפרויקטים */
/* ===== home catalog ===== */
function renderHome(){
  var m=$("main"), all=S.projects, isAdmin=S.role==="admin", h='';
  if(!isAdmin && !all.length){
    m.innerHTML='<div class="card" style="text-align:center;padding:36px 20px"><h3 style="justify-content:center">עדיין לא שויך פרויקט לחשבון הזה</h3>'+
      '<div class="hint">נכנסת עם <span dir="ltr">'+esc(S.email)+'</span>. אם זה האימייל הנכון, המעצבת צריכה לשייך אותו לפרויקט שלך.</div></div>';
    return;
  }
  if(isAdmin){
    h+=tabsBar();
    if(S.tab!=="projects"){
      m.innerHTML=h+'<div id="tabBody"></div>'; wireTabs();
      if(S.tab==="today") renderToday(); else if(S.tab==="contacts") renderContacts(); else if(S.tab==="quotes") renderQuotes(); else renderInbox();
      return;
    }
    var activeCount=all.filter(function(p){return overall(p)<100;}).length;
    h+='<div class="grid">'+
      '<div class="card"><h3>פרויקטים</h3><div class="kpi">'+all.length+'</div><div class="klabel">בתיק הסטודיו</div></div>'+
      '<div class="card"><h3>פעילים</h3><div class="kpi">'+activeCount+'</div><div class="klabel">בתהליך</div></div>'+
      '<div class="card"><h3>הושלמו</h3><div class="kpi">'+(all.length-activeCount)+'</div><div class="klabel">נמסרו</div></div></div>';
    var ot=[]; all.forEach(function(p){ p.tasks.forEach(function(t){ if(!t.done&&t.t) ot.push({p:p,t:t}); }); });
    ot.sort(function(a,b){ return String(a.t.due||"9999").localeCompare(String(b.t.due||"9999")); });
    if(ot.length){
      h+='<div class="sectitle">משימות פתוחות <span style="font-size:11px;color:var(--muted);font-weight:400">· '+ot.length+'</span></div><div class="card"><table><tr><th>משימה</th><th>פרויקט</th><th>עדיפות</th><th>יעד</th></tr>';
      ot.slice(0,15).forEach(function(x){ var k=PL[x.t.pri]?x.t.pri:"mid"; var late=x.t.due&&x.t.due<today();
        h+='<tr><td>'+esc(x.t.t)+'</td><td><a class="plink" data-open="'+esc(x.p.id)+'">'+esc(x.p.name)+'</a></td><td><span class="tag ro '+PC[k]+'">'+PL[k]+'</span></td><td'+(late?' style="color:var(--bad);font-weight:700"':'')+'>'+esc(fmtDate(x.t.due))+'</td></tr>'; });
      h+='</table>'+(ot.length>15?'<div class="hint">מוצגות 15 הקרובות מתוך '+ot.length+'.</div>':'')+'</div>';
    }
    h+='<div class="sectitle">הפרויקטים שלי<button class="btn primary sm" id="newProj">+ פרויקט חדש</button></div>';
    if(S.showNew){
      h+='<div class="card" style="margin-bottom:14px"><div class="cred">'+
        '<div><label class="klabel">שם הפרויקט</label><input class="ipt" id="npName" placeholder="למשל: דירת רוזן, רמת גן"></div>'+
        '<div><label class="klabel">לקוח</label><input class="ipt" id="npClient"></div>'+
        '<div><label class="klabel">קטגוריה</label><input class="ipt" id="npCat" placeholder="מגורים / מסחרי / שיפוץ"></div>'+
        '</div><div class="addrow"><button class="btn primary sm" id="npSave">יצירה</button> <button class="btn ghost sm" id="npCancel">ביטול</button> <span class="err" id="npErr"></span></div></div>';
    }
  } else {
    h+='<div class="sectitle">הפרויקטים שלך</div>';
  }
  var cats={}, order=[];
  all.forEach(function(p){ var c=isAdmin?(p.category||"כללי"):""; if(!cats[c]){cats[c]=[];order.push(c);} cats[c].push(p); });
  order.forEach(function(c){
    if(c) h+='<div class="cat-head">'+esc(c)+'</div>';
    h+='<div class="pcards">';
    cats[c].forEach(function(p){
      var pc=overall(p), next=p.stages.filter(function(s){return (+s.pct||0)<100;})[0];
      h+='<div class="pcard" data-open="'+esc(p.id)+'"><span class="ctag">'+pc+'%</span>'+
         '<div class="pn">'+esc(p.name)+'</div><div class="pc">'+(p.client?esc(p.client):'&nbsp;')+'</div>'+
         '<div class="pm"><span>'+(next?esc(next.nm):'הושלם')+'</span><span>'+pc+'%</span></div>'+
         '<div class="bar"><i style="width:'+pc+'%"></i></div></div>';
    });
    h+='</div>';
  });
  m.innerHTML=h;
  document.querySelectorAll('[data-open]').forEach(function(el){
    el.onclick=function(){ S.activeId=el.dataset.open; S.view="project"; renderApp(); window.scrollTo(0,0); };
  });
  if(isAdmin){
    wireTabs();
    sb.from("messages").select("project_id,sender_role,created_at").order("created_at",{ascending:false}).limit(300).then(function(r){
      if(r.error||!r.data) return; var seen={};
      r.data.forEach(function(m){ if(seen[m.project_id]) return; seen[m.project_id]=1;
        if(m.sender_role!=="client") return;
        document.querySelectorAll('.pcard[data-open="'+m.project_id+'"]').forEach(function(c){
          if(!c.querySelector(".newmsg")){ var b=document.createElement("div"); b.className="newmsg"; b.textContent="הודעה מהלקוח ממתינה לתשובה"; c.appendChild(b); } }); });
    });
    $("newProj").onclick=function(){ S.showNew=!S.showNew; renderHome(); };
    if(S.showNew){
      $("npCancel").onclick=function(){ S.showNew=false; renderHome(); };
      $("npSave").onclick=async function(){
        var name=$("npName").value.trim(); if(!name){ $("npErr").textContent="חסר שם פרויקט"; return; }
        $("npSave").disabled=true;
        var row={ name:name, client_name:$("npClient").value.trim(), category:$("npCat").value.trim()||"כללי",
          data:{vis:{}} };
        var r=await sb.from("projects").insert(row).select().single();
        if(r.error){ $("npSave").disabled=false; $("npErr").textContent="לא נשמר — נסי שוב"; return; }
        var NP=fromRow(r.data); NP.budgetLines=[]; NP.stages=defaultStages(); S.projects.push(NP); save(NP); S.activeId=r.data.id; S.showNew=false; S.view="project"; renderApp();
      };
    }
  }
}
