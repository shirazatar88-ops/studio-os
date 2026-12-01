/* סטודיו שירז עטר · יומן פגישות */
function meetingText(e){
  var t="סיכום פגישה · "+fmtDate(e.date)+(e.title?" · "+e.title:"");
  if(e.parts) t+="\nמשתתפים: "+e.parts;
  if(e.decisions) t+="\n\nהחלטות:\n"+e.decisions;
  if(e.todos&&e.todos.length) t+="\n\nמשימות להמשך:\n"+e.todos.map(function(x){return "• "+x;}).join("\n");
  if(e.text) t+="\n\n"+e.text;
  return t;
}
function journalHtml(P){
  var r='<div class="cred"><div style="flex:0 0 170px"><label class="klabel" for="jDate">תאריך</label><input class="ipt" type="date" id="jDate" value="'+today()+'"></div>'+
        '<div style="flex:1 1 220px"><label class="klabel" for="jTitle">נושא הפגישה</label><input class="ipt" id="jTitle" placeholder="למשל: פגישת שטח עם הקבלן"></div>'+
        '<div style="flex:1 1 220px"><label class="klabel" for="jParts">משתתפים</label><input class="ipt" id="jParts" placeholder="שירז, הלקוח, הקבלן"></div></div>'+
        '<div class="cred" style="margin-top:10px"><div style="flex:1 1 280px"><label class="klabel" for="jDec">החלטות</label><textarea class="ipt" id="jDec" rows="3" placeholder="מה סוכם בפגישה"></textarea></div>'+
        '<div style="flex:1 1 280px"><label class="klabel" for="jTodo">משימות להמשך (שורה לכל משימה)</label><textarea class="ipt" id="jTodo" rows="3" placeholder="לעדכן תכנית חשמל&#10;לשלוח הצעת מחיר ללקוח"></textarea></div></div>'+
        '<div class="addrow"><button class="btn primary sm" id="jAdd">שמירת סיכום פגישה</button> <span class="err" id="jErr" role="status"></span></div>';
  var idx=P.journal.map(function(e,i){return i;}).sort(function(a,b){ return String(P.journal[b].date).localeCompare(String(P.journal[a].date)) || b-a; });
  idx.forEach(function(i){
    var e=P.journal[i], structured=!!(e.decisions||e.parts||e.title||(e.todos&&e.todos.length));
    r+='<div class="jentry"><div class="jhead"><b>'+esc(fmtDate(e.date))+(e.title?' · '+esc(e.title):'')+'</b><button class="delx" aria-label="מחיקה" data-deljr="'+i+'">×</button></div>';
    if(e.parts) r+='<div class="jmeet"><b>משתתפים</b>'+esc(e.parts)+'</div>';
    if(e.decisions) r+='<div class="jmeet"><b>החלטות</b>'+esc(e.decisions).replace(/\n/g,"<br>")+'</div>';
    if(e.todos&&e.todos.length) r+='<div class="jmeet"><b>משימות להמשך</b>'+e.todos.map(function(x){return "• "+esc(x);}).join("<br>")+'</div>';
    if(e.text) r+='<div>'+esc(e.text).replace(/\n/g,"<br>")+'</div>';
    if(structured) r+='<div class="addrow"><button class="btn ghost sm" data-jsend="'+i+'">'+(e.sent?'נשלח ללקוח ✓ · שליחה חוזרת':'שלח סיכום לצ׳אט הלקוח')+'</button> '+
       ((e.todos&&e.todos.length)?'<button class="btn ghost sm" data-jconv="'+i+'"'+(e.converted?' disabled':'')+'>'+(e.converted?'המשימות נוספו לרשימה ✓':'המר משימות לרשימת המשימות')+'</button>':'')+'</div>';
    r+='</div>';
  });
  return r;
}
function wireJournal(P){
  var b=$("jAdd"); if(!b) return;
  b.onclick=function(){
    var e={date:$("jDate").value||today(),title:$("jTitle").value.trim(),parts:$("jParts").value.trim(),decisions:$("jDec").value.trim(),
           todos:$("jTodo").value.split("\n").map(function(x){return x.trim();}).filter(Boolean)};
    if(!e.title&&!e.decisions&&!e.todos.length){ $("jErr").textContent="יש למלא לפחות נושא, החלטות או משימות"; return; }
    P.journal.push(e); save(P); renderAdmin();
  };
  document.querySelectorAll('[data-jsend]').forEach(function(el){ el.onclick=async function(){
    var e=P.journal[+el.dataset.jsend];
    if(!confirm("לשלוח את סיכום הפגישה ללקוח בצ׳אט של הפרויקט? הלקוח יראה את המשתתפים, ההחלטות והמשימות.")) return;
    el.disabled=true;
    var r=await sb.from("messages").insert({project_id:P.id,sender_role:"admin",body:meetingText(e).slice(0,3900)});
    if(r.error){ el.disabled=false; setStat("הסיכום לא נשלח",true); return; }
    e.sent=today(); save(P); renderAdmin();
  }; });
  document.querySelectorAll('[data-jconv]').forEach(function(el){ el.onclick=function(){
    var e=P.journal[+el.dataset.jconv]; if(e.converted) return;
    (e.todos||[]).forEach(function(x){ P.tasks.push({t:x,pri:"mid",due:"",done:false}); });
    e.converted=today(); save(P); renderAdmin();
  }; });
}
