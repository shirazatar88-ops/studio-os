/* סטודיו שירז עטר · מהמייל */
var IK={quote:"הצעת מחיר",meeting:"תיאום פגישה",question:"שאלה / תשובה",other:"אחר"}, IC={quote:"wait",meeting:"ok",question:"no",other:"todo"};
async function renderInbox(){
  var body=$("tabBody"); body.innerHTML='<div class="hint">טוען…</div>';
  var r=await sb.from("inbox_items").select("*").order("received_at",{ascending:false}).limit(200);
  if(S.tab!=="inbox"||!$("tabBody")) return;
  var rows=r.error?[]:(r.data||[]);
  var h='<div class="sectitle">מהמייל · הצעות מחיר, תיאומים ותשובות<a class="btn primary sm" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://mail.google.com/">פתיחת תיבת המייל</a></div><div class="card">';
  if(!rows.length) h+='<div class="hint" style="margin:0">עדיין לא רוכזו כאן פריטים מהמייל. הפריטים נאספים מתיבת המייל העסקית ומופיעים כאן עם קישור למייל המקורי.</div>';
  else {
    h+='<table class="wide"><tr><th>טופל</th><th>תאריך</th><th>סוג</th><th>מאת</th><th>נושא ותקציר</th><th>פרויקט</th><th>פעולות מהירות</th><th>קישור</th><th></th></tr>';
    rows.forEach(function(x){ var k=IK[x.kind]?x.kind:"other";
      var opts='<option value="">—</option>'+S.projects.map(function(p){ return '<option value="'+esc(p.id)+'"'+(p.id===x.project_id?' selected':'')+'>'+esc(p.name)+'</option>'; }).join("");
      var lk=/^https:\/\//i.test(x.link||"")?'<a class="plink" target="_blank" rel="noopener noreferrer" href="'+esc(x.link)+'">פתיחה</a>':'';
      h+='<tr'+(x.done?' style="opacity:.5"':'')+'><td><input type="checkbox" aria-label="סימון כטופל" data-ibdone="'+x.id+'"'+(x.done?' checked':'')+'></td><td style="white-space:nowrap">'+esc(fmtDate(x.received_at))+'</td>'+
         '<td><span class="tag ro '+IC[k]+'">'+IK[k]+'</span></td><td>'+esc(x.from_name||x.from_email)+'</td><td><b>'+esc(x.subject)+'</b><div style="color:var(--muted)">'+esc(x.summary)+'</div></td>'+
         '<td><select class="ipt" aria-label="שיוך לפרויקט" data-ibproj="'+x.id+'">'+opts+'</select></td>'+
         '<td style="white-space:nowrap"><button class="btn ghost sm" data-ibtask="'+x.id+'">הפוך למשימה בפרויקט</button> <button class="btn ghost sm" data-ibquote="'+x.id+'">הוסף כהצעת מחיר לתקציב</button><div class="hint" style="margin:4px 0 0" id="ibmsg'+x.id+'"></div></td><td>'+lk+'</td><td><button class="delx" aria-label="הסרה מהרשימה" data-ibdel="'+x.id+'">×</button></td></tr>'; });
    h+='</table>';
  }
  h+='</div>';
  body.innerHTML=h;
  document.querySelectorAll('[data-ibdone]').forEach(function(el){ el.onchange=async function(){ await sb.from("inbox_items").update({done:el.checked}).eq("id",+el.dataset.ibdone); renderInbox(); }; });
  document.querySelectorAll('[data-ibproj]').forEach(function(el){ el.onchange=async function(){ await sb.from("inbox_items").update({project_id:el.value||null}).eq("id",+el.dataset.ibproj); }; });
  function ibAct(el,kind){
    var id=+el.dataset[kind], x=rows.filter(function(r){return r.id===id;})[0], msg=$("ibmsg"+id);
    var sel=document.querySelector('[data-ibproj="'+id+'"]'), P=byId(sel&&sel.value);
    if(!P){ msg.style.color="var(--bad)"; msg.textContent="יש לבחור קודם פרויקט בעמודה ״פרויקט״"; return; }
    var who=x.from_name||x.from_email||"";
    if(kind==="ibtask"){ P.tasks.push({t:(x.subject||"פריט מהמייל")+(who?" — "+who:""),pri:"mid",due:"",done:false,cat:x.kind==="quote"?"approvals":"calls",wait:""}); msg.textContent="נוספה משימה בפרויקט "+P.name+" ✓"; }
    else { P.budgetLines.push({nm:(who?who+" — ":"")+(x.subject||"הצעת מחיר"),amount:0,paid:0,status:"offer"}); msg.textContent="נוספה שורת ״בהצעה״ בתקציב של "+P.name+" — יש להשלים שם את הסכום ✓"; }
    msg.style.color="var(--ok)"; save(P); flush();
  }
  document.querySelectorAll('[data-ibtask]').forEach(function(el){ el.onclick=function(){ ibAct(el,"ibtask"); }; });
  document.querySelectorAll('[data-ibquote]').forEach(function(el){ el.onclick=function(){ ibAct(el,"ibquote"); }; });
  document.querySelectorAll('[data-ibdel]').forEach(function(el){ el.onclick=async function(){ if(!confirm("להסיר את הפריט מהרשימה? המייל עצמו לא נמחק.")) return; await sb.from("inbox_items").delete().eq("id",+el.dataset.ibdel); renderInbox(); }; });
}
