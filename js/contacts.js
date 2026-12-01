/* סטודיו שירז עטר · ספקים ואנשי קשר */
function safeUrl(u){ u=(u||"").trim(); if(!u) return ""; if(!/^https?:\/\//i.test(u)) u="https://"+u; return u; }
async function renderContacts(){
  var body=$("tabBody"); body.innerHTML='<div class="hint">טוען…</div>';
  var r=await sb.from("contacts").select("*").order("created_at",{ascending:true});
  if(S.tab!=="contacts"||!$("tabBody")) return;
  S.contacts=r.error?[]:(r.data||[]); drawContacts();
}
function drawContacts(){
  var body=$("tabBody"); if(!body) return;
  var q=(S.ctQ||"").trim().toLowerCase(), fc=S.ctCat||"";
  var catsAll={}; S.contacts.forEach(function(c){ var k=(c.trade||"").trim()||"ללא סיווג"; catsAll[k]=(catsAll[k]||0)+1; });
  var catNames=Object.keys(catsAll).sort(function(a,b){ return a.localeCompare(b,"he"); });
  var list=S.contacts.filter(function(c){
    var k=(c.trade||"").trim()||"ללא סיווג";
    if(fc&&k!==fc) return false;
    if(!q) return true;
    return [c.name,c.trade,c.person,c.phone,c.email,c.notes].join(" ").toLowerCase().indexOf(q)>=0;
  });
  var h='<div class="sectitle">ספקים ואנשי קשר<button class="btn primary sm" id="ctAdd">+ איש קשר</button></div>';
  h+='<div class="filterbar"><input class="ipt" id="ctSearch" style="width:auto;min-width:220px;flex:1 1 220px;max-width:340px" placeholder="חיפוש לפי שם, תחום, טלפון…" aria-label="חיפוש אנשי קשר" value="'+esc(S.ctQ||"")+'">'+
     '<div class="chips" role="group" aria-label="סינון לפי סיווג"><button class="chip'+(fc?'':' on')+'" data-ctcat="">הכול <b>'+S.contacts.length+'</b></button>'+
     catNames.map(function(k){ return '<button class="chip'+(fc===k?' on':'')+'" data-ctcat="'+esc(k)+'">'+esc(k)+' <b>'+catsAll[k]+'</b></button>'; }).join("")+'</div></div>';
  if(!S.contacts.length) h+='<div class="card"><div class="hint" style="margin:0">הרשימה ריקה. הוסיפי ספקים, קבלנים ויועצים שאת עובדת איתם, כולל אחוז העמלה שסוכם.</div></div>';
  else if(!list.length) h+='<div class="card"><div class="hint" style="margin:0">לא נמצאו אנשי קשר לפי החיפוש או הסינון.</div></div>';
  var groups={}, order=[];
  list.forEach(function(c){ var k=(c.trade||"").trim()||"ללא סיווג"; if(!groups[k]){groups[k]=[];order.push(k);} groups[k].push(c); });
  order.sort(function(a,b){ return a.localeCompare(b,"he"); });
  order.forEach(function(k){
    h+='<div class="cat-head">'+esc(k)+' <span style="color:var(--muted);font-weight:400">· '+groups[k].length+'</span></div><div class="ccards">';
    groups[k].forEach(function(c){
      var id=esc(c.id);
      if(S.ctEdit===c.id){
        function f(label,field,extra){ return '<div><label class="klabel" for="ct_'+field+'_'+id+'">'+label+'</label><input class="ipt" id="ct_'+field+'_'+id+'" data-ct="'+field+'" data-id="'+id+'" value="'+esc(c[field]==null?"":c[field])+'" '+(extra||"")+'></div>'; }
        h+='<div class="ccard editing"><div class="cform">'+f("שם","name")+f("סיווג / תחום","trade",'list="ctTrades"')+f("איש קשר","person")+f("טלפון","phone",'dir="ltr" inputmode="tel"')+
           f("מייל","email",'dir="ltr" type="email"')+f("אתר / קישור","url",'dir="ltr"')+f("עמלה %","commission_pct",'type="number" step="0.5" min="0" max="100"')+
           '<div style="grid-column:1/-1"><label class="klabel" for="ct_notes_'+id+'">הערות</label><textarea class="ipt" rows="2" id="ct_notes_'+id+'" data-ct="notes" data-id="'+id+'">'+esc(c.notes)+'</textarea></div></div>'+
           '<div class="addrow" style="display:flex;justify-content:space-between;gap:8px"><button class="btn primary sm" data-ctdone="'+id+'">סיום עריכה</button><button class="btn ghost sm" style="color:var(--bad)" data-delct="'+id+'">מחיקה</button></div></div>';
      } else {
        var acts=[];
        if(c.phone){ var tel=c.phone.replace(/[^0-9+*#]/g,""); acts.push('<a class="cact" href="tel:'+esc(tel)+'">חיוג</a>');
          var wa=tel.replace(/^\+/,"").replace(/^0/,"972"); if(/^9725\d{8}$/.test(wa)) acts.push('<a class="cact" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'">וואטסאפ</a>'); }
        if(c.email) acts.push('<a class="cact" href="mailto:'+esc(c.email)+'">מייל</a>');
        if(c.url) acts.push('<a class="cact" target="_blank" rel="noopener noreferrer" href="'+esc(safeUrl(c.url))+'">אתר</a>');
        h+='<div class="ccard"><div class="chead"><div><div class="cname">'+esc(c.name||"ללא שם")+'</div>'+(c.person?'<div class="cperson">'+esc(c.person)+'</div>':'')+'</div>'+
           (c.commission_pct!=null&&c.commission_pct!==""?'<span class="tag ro ok" title="אחוז עמלה">עמלה '+esc(c.commission_pct)+'%</span>':'')+'</div>'+
           (c.phone?'<div class="cline" dir="ltr">'+esc(c.phone)+'</div>':'')+(c.email?'<div class="cline" dir="ltr">'+esc(c.email)+'</div>':'')+
           (c.notes?'<div class="cnotes">'+esc(c.notes)+'</div>':'')+
           '<div class="cacts">'+acts.join("")+'<button class="cact edit" data-ctedit="'+id+'">עריכה</button></div></div>';
      }
    });
    h+='</div>';
  });
  h+='<datalist id="ctTrades">'+catNames.filter(function(k){return k!=="ללא סיווג";}).map(function(k){return '<option value="'+esc(k)+'">';}).join("")+'</datalist>';
  h+='<div class="hint">הרשימה פנימית לסטודיו ואינה מוצגת ללקוחות. הקוביות מקובצות לפי השדה "סיווג / תחום"; שינוי הסיווג מעביר את איש הקשר לקבוצה אחרת. אחוז העמלה לתיעוד בלבד.</div><div class="err" id="ctErr" role="status"></div>';
  body.innerHTML=h;
  $("ctAdd").onclick=async function(){ var r=await sb.from("contacts").insert({name:"ספק חדש",trade:fc&&fc!=="ללא סיווג"?fc:""}).select().single(); if(r.error){ $("ctErr").textContent="לא נשמר — נסי שוב"; return; } S.contacts.push(r.data); S.ctEdit=r.data.id; S.ctQ=""; drawContacts(); };
  var se=$("ctSearch"); se.oninput=function(){ S.ctQ=se.value; var pos=se.selectionStart; drawContacts(); var n=$("ctSearch"); n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} };
  document.querySelectorAll('[data-ctcat]').forEach(function(el){ el.onclick=function(){ S.ctCat=el.dataset.ctcat; drawContacts(); }; });
  document.querySelectorAll('[data-ctedit]').forEach(function(el){ el.onclick=function(){ S.ctEdit=el.dataset.ctedit; drawContacts(); }; });
  document.querySelectorAll('[data-ctdone]').forEach(function(el){ el.onclick=function(){ setTimeout(function(){ S.ctEdit=null; drawContacts(); },150); }; });
  document.querySelectorAll('[data-ct]').forEach(function(el){ el.onchange=async function(){
    var f=el.dataset.ct, v=el.value, c=S.contacts.filter(function(x){return x.id===el.dataset.id;})[0]; if(!c) return;
    if(f==="commission_pct") v=(v===""?null:(+v||0)); c[f]=v; var u={}; u[f]=v;
    var r=await sb.from("contacts").update(u).eq("id",c.id); var e=$("ctErr"); if(e) e.textContent=r.error?"השינוי לא נשמר — בדקי חיבור":""; }; });
  document.querySelectorAll('[data-delct]').forEach(function(el){ el.onclick=async function(){ if(!confirm("למחוק את איש הקשר?")) return;
    var r=await sb.from("contacts").delete().eq("id",el.dataset.delct); if(r.error) return; S.contacts=S.contacts.filter(function(x){return x.id!==el.dataset.delct;}); S.ctEdit=null; drawContacts(); }; });
}
