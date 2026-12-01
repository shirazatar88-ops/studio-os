/* סטודיו שירז עטר · הודעות עם הלקוח */
function chatBox(){
  return '<div id="chatList" class="chatlist"><div class="hint" style="margin:0">טוען הודעות…</div></div>'+
         '<div class="chatform"><textarea class="ipt" id="chatText" rows="2" maxlength="4000" placeholder="כתיבת הודעה…"></textarea>'+
         '<button class="btn primary sm" id="chatSend">שליחה</button></div><div class="err" id="chatErr"></div>';
}
function fmtTime(s){ var d=new Date(s); if(isNaN(d)) return ""; function z(n){return ("0"+n).slice(-2);} return z(d.getDate())+"/"+z(d.getMonth()+1)+" "+z(d.getHours())+":"+z(d.getMinutes()); }
var chatSig="";
async function loadChat(P){
  var r=await sb.from("messages").select("id,sender_role,body,created_at").eq("project_id",P.id).order("created_at",{ascending:true}).limit(300);
  var el=$("chatList"); if(!el||r.error) return;
  var rows=r.data||[], sig=P.id+":"+rows.length+":"+(rows.length?rows[rows.length-1].id:0);
  if(sig===chatSig && el.dataset.sig===sig) return;
  chatSig=sig; el.dataset.sig=sig;
  if(!rows.length){ el.innerHTML='<div class="hint" style="margin:0">אין הודעות עדיין. אפשר לכתוב כאן שאלה או עדכון על הפרויקט.</div>'; return; }
  el.innerHTML=rows.map(function(m){
    var mine=m.sender_role===S.role;
    return '<div class="msg '+(mine?'mine':'theirs')+'"><div class="mmeta">'+(m.sender_role==="admin"?"שירז עטר":"הלקוח")+' · '+fmtTime(m.created_at)+'</div>'+
           '<div>'+esc(m.body).replace(/\n/g,"<br>")+'</div></div>';
  }).join("");
  el.scrollTop=el.scrollHeight;
}
function wireChat(P){
  var tx=$("chatText"), btn=$("chatSend"); if(!tx) return;
  tx.value=S.chatDraft[P.id]||"";
  tx.oninput=function(){ S.chatDraft[P.id]=tx.value; };
  btn.onclick=async function(){
    var b=tx.value.trim(); if(!b) return;
    btn.disabled=true; $("chatErr").textContent="";
    var r=await sb.from("messages").insert({project_id:P.id,sender_role:S.role,body:b});
    btn.disabled=false;
    if(r.error){ $("chatErr").textContent="ההודעה לא נשלחה — נסו שוב"; return; }
    tx.value=""; S.chatDraft[P.id]=""; loadChat(P);
  };
  loadChat(P);
  clearInterval(chatTimer);
  chatTimer=setInterval(function(){ if(!document.hidden) loadChat(P); },15000);
}
