/* סטודיו שירז עטר · סרגל עליון, תפריט תצוגה וניווט */
/* ===== shell ===== */
function renderApp(){
  clearInterval(chatTimer);
  var isAdmin=S.role==="admin", title, right='';
  if(S.view==="home"){
    title='<div class="proj">מערכת ניהול הסטודיו<small>שירז עטר · אדריכלות ועיצוב פנים</small></div>';
  } else {
    var P=active();
    title='<div class="proj">'+esc(P.name)+'<small>'+esc(isAdmin?P.category:P.designer)+'</small></div>';
    if(isAdmin||S.projects.length>1) right+='<button class="btn ghost sm" id="homeBtn">→ כל הפרויקטים</button>';
    if(isAdmin) right+='<button class="switch'+(S.preview?' on':'')+'" id="pvBtn" role="switch" aria-checked="'+(S.preview?'true':'false')+'"><span class="knob" aria-hidden="true"></span>תצוגת לקוח</button>';
  }
  if(isAdmin) right+='<span id="saveStat" class="savestat"></span>';
  if(isAdmin){
    var pvOn=S.view!=="home"&&S.preview, cur=pvOn?active():null;
    right+='<div class="rolewrap"><button class="bell" id="bellBtn" aria-haspopup="true" aria-expanded="false">התראות<span class="bcount" id="bellCount" hidden></span></button><div class="rolemenu notif" id="bellMenu" role="menu" hidden></div></div>';
    right+='<div class="rolewrap"><button class="role-pill rolebtn'+(pvOn?' pv':'')+'" id="roleBtn" aria-haspopup="true" aria-expanded="false">'+(pvOn?('תצוגת לקוח · '+esc(cur.client||cur.name)):'צג מנהלת')+' ▾</button>'+
      '<div class="rolemenu" id="roleMenu" role="menu" hidden>'+
      '<button role="menuitem" class="ritem'+(pvOn?'':' on')+'" data-roleview="admin"><b>צג מנהלת</b><span>המסך המלא שלי</span></button>'+
      '<div class="rhead">לראות מה הלקוח רואה</div>'+
      (S.projects.length?S.projects.map(function(p){ var on=pvOn&&p.id===S.activeId;
        return '<button role="menuitem" class="ritem'+(on?' on':'')+'" data-roleview="'+esc(p.id)+'"><b>'+esc(p.client||"ללא שם לקוח")+'</b><span>'+esc(p.name)+(p.clientEmail?'':' · עדיין בלי גישה')+'</span></button>'; }).join(""):'<div class="rhead" style="font-weight:400">אין פרויקטים עדיין</div>')+
      '</div></div>';
  } else right+='<span class="role-pill">צג לקוח</span>';
  right+='<button class="btn ghost sm" id="logoutBtn">יציאה</button>';
  app.innerHTML='<div class="topbar"><div class="topin">'+title+'<div class="trow">'+right+'</div></div></div><div class="wrap" id="main"></div><div class="ver" style="padding-bottom:18px">גרסה '+BUILD+'</div>';
  $("logoutBtn").onclick=logout;
  var rb=$("roleBtn"), rm=$("roleMenu");
  if(rb&&rm){
    rb.onclick=function(ev){ ev.stopPropagation(); rm.hidden=!rm.hidden; rb.setAttribute("aria-expanded",rm.hidden?"false":"true"); };
    document.onclick=function(){ ["roleMenu","bellMenu"].forEach(function(id){ var m=$(id); if(m&&!m.hidden) m.hidden=true; }); var b=$("roleBtn"); if(b) b.setAttribute("aria-expanded","false"); var bb=$("bellBtn"); if(bb) bb.setAttribute("aria-expanded","false"); };
    var bell=$("bellBtn"), bm=$("bellMenu");
    if(bell&&bm){ bell.onclick=function(ev){ ev.stopPropagation(); rm.hidden=true; if(bm.hidden) paintBell(true); bm.hidden=!bm.hidden; bell.setAttribute("aria-expanded",bm.hidden?"false":"true"); }; bm.onclick=function(ev){ ev.stopPropagation(); }; paintBell(); }
    document.onkeydown=function(e){ if(e.key==="Escape"){ var m=$("roleMenu"); if(m) m.hidden=true; } };
    document.querySelectorAll('[data-roleview]').forEach(function(el){ el.onclick=async function(ev){ ev.stopPropagation();
      await flush();
      if(el.dataset.roleview==="admin"){ S.preview=false; }
      else { S.activeId=el.dataset.roleview; S.view="project"; S.preview=true; }
      renderApp(); window.scrollTo(0,0); }; });
  }
  var hb=$("homeBtn"); if(hb) hb.onclick=function(){ S.view="home"; S.preview=false; renderApp(); };
  var pv=$("pvBtn"); if(pv) pv.onclick=async function(){ await flush(); S.preview=!S.preview; renderApp(); window.scrollTo(0,0); };
  if(S.view==="home") renderHome();
  else if(isAdmin && !S.preview) renderAdmin();
  else if(isAdmin) renderClient(viewOf(active()), true);
  else renderClient(active(), false);
}

function buildNav(){
  var m=$("main"); if(!m) return;
  var ts=[].slice.call(m.querySelectorAll(".sectitle")); if(ts.length<4) return;
  var nav=document.createElement("nav"); nav.className="secnav"; nav.setAttribute("aria-label","ניווט בתוך הפרויקט");
  var tb=document.querySelector(".topbar"); nav.style.top=(tb?tb.offsetHeight:0)+"px";
  ts.forEach(function(t,i){
    var label=(t.firstChild&&t.firstChild.nodeType===3?t.firstChild.textContent:t.textContent).trim().replace(/[·\s]+$/,"");
    if(!label) return; t.id="sec"+i;
    var b=document.createElement("button"); b.type="button"; b.textContent=label;
    b.onclick=function(){ t.scrollIntoView({behavior:"smooth",block:"start"}); };
    nav.appendChild(b);
  });
  m.insertBefore(nav,m.firstChild);
}
