/* סטודיו שירז עטר · כניסה, הרשמה, איפוס סיסמה וטעינת נתונים */
/* ===== auth screens ===== */
function authShell(inner){
  app.innerHTML='<div id="login"><div class="loginbox">'+
    '<div class="brand">SHIRAZ ATAR · STUDIO</div>'+
    '<div class="ptitle">מערכת ניהול הסטודיו</div>'+
    '<div class="psub">ניהול פרויקטים · אדריכלות ועיצוב פנים</div>'+inner+'<div class="ver">גרסה '+BUILD+'</div></div></div>';
}
function renderLogin(msg, ok){
  authShell(
    '<div class="fld"><label>אימייל</label><input id="em" type="email" autocomplete="username" dir="ltr"></div>'+
    '<div class="fld"><label>סיסמה</label><input id="pw" type="password" autocomplete="current-password" dir="ltr"></div>'+
    '<div class="err" id="authMsg" style="'+(ok?'color:var(--ok)':'')+'">'+(msg||"")+'</div>'+
    '<button class="btn primary" style="width:100%;margin-top:6px" id="loginBtn">כניסה</button>'+
    '<div class="authlinks"><a id="toSignup">כניסה ראשונה? יצירת סיסמה</a><a id="toForgot">שכחתי סיסמה</a></div>');
  async function go(){
    var em=cleanEmail($("em").value), pw=$("pw").value;
    if(!em||!pw){ $("authMsg").textContent="יש למלא אימייל וסיסמה"; return; }
    $("loginBtn").disabled=true;
    var r=await sb.auth.signInWithPassword({email:em,password:pw});
    if(r.error){ $("loginBtn").disabled=false;
      $("authMsg").textContent = /confirm/i.test(r.error.message) ? "יש לאשר קודם את המייל שנשלח אלייך" : "אימייל או סיסמה שגויים"; return; }
    enter();
  }
  $("loginBtn").onclick=go;
  $("pw").addEventListener("keydown",function(e){ if(e.key==="Enter") go(); });
  $("toSignup").onclick=function(){ renderSignup(); };
  $("toForgot").onclick=function(){ renderForgot(); };
}
function renderSignup(msg){
  authShell(
    '<div class="hint" style="margin-bottom:12px;text-align:right">כניסה ראשונה: הזיני את האימייל שלך ובחרי סיסמה. יישלח אלייך מייל לאישור.</div>'+
    '<div class="fld"><label>אימייל</label><input id="em" type="email" autocomplete="username" dir="ltr"></div>'+
    '<div class="fld"><label>סיסמה חדשה (6 תווים לפחות)</label><input id="pw" type="password" autocomplete="new-password" dir="ltr"></div>'+
    '<div class="err" id="authMsg">'+(msg||"")+'</div>'+
    '<button class="btn primary" style="width:100%;margin-top:6px" id="suBtn">יצירת חשבון</button>'+
    '<div class="authlinks"><a id="toLogin">חזרה לכניסה</a></div>');
  $("toLogin").onclick=function(){ renderLogin(); };
  $("suBtn").onclick=async function(){
    var em=cleanEmail($("em").value), pw=$("pw").value;
    if(!em||pw.length<6){ $("authMsg").textContent="אימייל תקין וסיסמה של 6 תווים לפחות"; return; }
    $("suBtn").disabled=true;
    var r=await sb.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+location.pathname}});
    if(r.error){ $("suBtn").disabled=false; $("authMsg").textContent="לא ניתן ליצור חשבון: "+r.error.message; return; }
    if(r.data&&r.data.session){ enter(); return; }
    renderLogin("נשלח מייל אישור. לחצי על הקישור שבו ואז היכנסי כאן.", true);
  };
}
function renderForgot(){
  authShell(
    '<div class="fld"><label>אימייל</label><input id="em" type="email" dir="ltr"></div>'+
    '<div class="err" id="authMsg"></div>'+
    '<button class="btn primary" style="width:100%;margin-top:6px" id="fgBtn">שליחת קישור לאיפוס</button>'+
    '<div class="authlinks"><a id="toLogin">חזרה לכניסה</a></div>');
  $("toLogin").onclick=function(){ renderLogin(); };
  $("fgBtn").onclick=async function(){
    var em=cleanEmail($("em").value); if(!em){ $("authMsg").textContent="יש להזין אימייל"; return; }
    await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});
    renderLogin("אם האימייל רשום, נשלח אליו קישור לאיפוס סיסמה.", true);
  };
}
function renderNewPass(){
  authShell(
    '<div class="fld"><label>סיסמה חדשה (6 תווים לפחות)</label><input id="pw" type="password" autocomplete="new-password" dir="ltr"></div>'+
    '<div class="err" id="authMsg"></div>'+
    '<button class="btn primary" style="width:100%;margin-top:6px" id="npBtn">שמירת סיסמה</button>');
  $("npBtn").onclick=async function(){
    var pw=$("pw").value; if(pw.length<6){ $("authMsg").textContent="6 תווים לפחות"; return; }
    var r=await sb.auth.updateUser({password:pw});
    if(r.error){ $("authMsg").textContent="לא ניתן לעדכן: "+r.error.message; return; }
    enter();
  };
}

/* ===== data loading ===== */
async function loadAdmin(){
  var r=await sb.from("projects").select("*").order("created_at",{ascending:true});
  if(r.error) throw r.error;
  S.projects=r.data.map(fromRow);
}
async function loadClient(){
  var r=await sb.rpc("client_projects");
  if(r.error) throw r.error;
  S.projects=(r.data||[]).map(function(x){ return fromRow({id:x.id,name:x.name,designer:x.designer,shopping_deadline:x.shopping_deadline,data:x.data}); });
}
async function enter(){
  app.innerHTML='<div style="padding:60px;text-align:center;color:var(--muted)">טוען…</div>';
  clearInterval(refreshTimer);
  try{
    var u=await sb.auth.getUser();
    if(u.error||!u.data.user){ renderLogin(); return; }
    S.email=u.data.user.email||"";
    var a=await sb.rpc("is_admin"); if(a.error) throw a.error;
    if(a.data===true){ S.role="admin"; await loadAdmin(); S.view="home"; await loadSignals();
      refreshTimer=setInterval(async function(){ if(document.hidden||S.role!=="admin") return; await loadSignals(); paintBell(); },120000);
      setTimeout(dailyNotify,1500); }
    else {
      S.role="client"; await loadClient();
      if(S.projects.length===1){ S.activeId=S.projects[0].id; S.view="project"; } else S.view="home";
      refreshTimer=setInterval(clientRefresh,30000);
    }
    renderApp();
  }catch(e){ renderLogin("שגיאת התחברות לשרת. נסי שוב."); }
}
async function clientRefresh(){
  if(S.role!=="client"||document.hidden) return;
  var ae=document.activeElement, ct=$("chatText"), cn=$("cfNote"), ca=$("cfAmount"), cf=$("cfFile");
  if((ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))||(ct&&ct.value)||(cn&&cn.value)||(ca&&ca.value)||(cf&&cf.files&&cf.files.length)) return; // don't interrupt typing
  try{ await loadClient(); var y=window.scrollY; renderApp(); window.scrollTo(0,y); }catch(e){}
}
document.addEventListener("visibilitychange",function(){ if(!document.hidden) clientRefresh(); });
async function logout(){ clearInterval(refreshTimer); clearInterval(chatTimer); await flush(); await sb.auth.signOut(); S.projects=[]; S.role=null; renderLogin(); }
