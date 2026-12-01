/* סטודיו שירז עטר · מסמכים שהלקוח מעלה */
var KIND={receipt:"קבלה",quote:"הצעת מחיר",other:"מסמך"}, KC={receipt:"ok",quote:"wait",other:"todo"};
function clientFilesBox(){
  return '<div class="cred" id="cfForm">'+
    '<div style="flex:0 0 150px"><label class="klabel" for="cfKind">סוג</label><select class="ipt" id="cfKind"><option value="receipt">קבלה</option><option value="quote">הצעת מחיר</option><option value="other">מסמך אחר</option></select></div>'+
    '<div style="flex:0 0 130px"><label class="klabel" for="cfAmount">סכום (לא חובה)</label><input class="ipt" id="cfAmount" type="number" inputmode="decimal"></div>'+
    '<div style="flex:1 1 200px"><label class="klabel" for="cfNote">הערה (ממי, על מה)</label><input class="ipt" id="cfNote" maxlength="300"></div>'+
    '<div style="flex:1 1 200px"><label class="klabel" for="cfFile">קובץ</label><input class="ipt" id="cfFile" type="file" accept=".pdf,.png,.jpg,.jpeg,.heic,.doc,.docx,.xls,.xlsx"></div></div>'+
    '<div class="addrow"><button class="btn primary sm" id="cfAdd">העלאה</button> <span class="err" id="cfErr" role="status"></span></div>'+
    '<div id="cfList" style="margin-top:12px"><div class="hint" style="margin:0">טוען…</div></div>';
}
async function loadClientFiles(P){
  var r=await sb.from("client_files").select("id,path,name,kind,amount,note,uploader_role,created_at,deleted_at,deleted_by").eq("project_id",P.id).order("created_at",{ascending:false}).limit(500);
  var el=$("cfList"); if(!el) return;
  if(r.error){ el.innerHTML='<div class="hint" style="margin:0">לא ניתן לטעון את המסמכים.</div>'; return; }
  var all=r.data||[], isAdmin=S.role==="admin";
  var rows=all.filter(function(f){return !f.deleted_at;}), gone=(isAdmin&&!S.preview)?all.filter(function(f){return f.deleted_at;}):[];
  function table(list,archived){
    var h='<table><tr><th>מסמך</th><th>סוג</th><th>סכום</th><th>הערה</th><th>תאריך</th><th>הועלה ע״י</th>'+(archived?'<th>נמחק</th>':'')+'<th></th></tr>';
    list.forEach(function(f){
      var k=KIND[f.kind]?f.kind:"other";
      var canDel=isAdmin||f.uploader_role==="client";
      h+='<tr'+(archived?' style="opacity:.75"':'')+'><td><a class="plink" data-file="'+esc(f.path)+'">'+esc(f.name)+'</a></td><td><span class="tag ro '+KC[k]+'">'+KIND[k]+'</span></td>'+
         '<td class="money">'+(f.amount!=null?money(f.amount):'')+'</td><td>'+esc(f.note)+'</td><td>'+esc(fmtDate(f.created_at))+'</td>'+
         '<td>'+(f.uploader_role==="admin"?"המעצבת":"הלקוח")+'</td>'+
         (archived?'<td><span class="tag ro no">נמחק ע״י לקוח</span> '+esc(fmtDate(f.deleted_at))+'</td>':'')+
         '<td>'+(canDel?'<button class="delx" aria-label="'+(archived?'מחיקה לצמיתות':'מחיקת המסמך')+'" data-delcf="'+esc(f.id)+'" data-path="'+esc(f.path)+'">×</button>':'')+'</td></tr>';
    });
    return h+'</table>';
  }
  var h='';
  if(!rows.length) h+='<div class="hint" style="margin:0">עדיין לא הועלו מסמכים. אפשר להעלות כאן כל קבלה, הצעת מחיר או מסמך שקשור לפרויקט.</div>';
  else {
    var sumR=0,sumQ=0; rows.forEach(function(f){ if(f.kind==="receipt") sumR+=(+f.amount||0); if(f.kind==="quote") sumQ+=(+f.amount||0); });
    h+=table(rows,false);
    if(sumR||sumQ) h+='<div class="hint">סה״כ קבלות: <b>'+money(sumR)+'</b> · סה״כ הצעות מחיר: <b>'+money(sumQ)+'</b> (לפי הסכומים שהוזנו)</div>';
  }
  if(gone.length) h+='<div class="sectitle" style="font-size:13px;margin-top:18px">ארכיון מחיקות <span style="font-size:11px;color:var(--muted);font-weight:400">· '+gone.length+' מסמכים שהלקוח מחק · נשמרים אצלך לתיעוד</span></div>'+table(gone,true);
  el.innerHTML=h; wireFiles();
  document.querySelectorAll('[data-delcf]').forEach(function(b){ b.onclick=async function(){
    if(S.role==="client"){
      if(!confirm("להסיר את המסמך מהרשימה?")) return;
      await sb.rpc("client_file_remove",{fid:b.dataset.delcf});
    } else {
      if(!confirm("למחוק את המסמך לצמיתות? הקובץ יימחק גם מהאחסון ולא ניתן יהיה לשחזר.")) return;
      await sb.storage.from("plans").remove([b.dataset.path]);
      await sb.from("client_files").delete().eq("id",b.dataset.delcf);
    }
    loadClientFiles(P); }; });
}
function wireClientFiles(P){
  var btn=$("cfAdd"); if(!btn) return;
  btn.onclick=async function(){
    var f=$("cfFile").files[0], err=$("cfErr"); err.style.color=""; err.textContent="";
    if(!f){ err.textContent="יש לבחור קובץ"; return; }
    if(f.size>50*1024*1024){ err.textContent="קובץ גדול מדי (עד 50MB)"; return; }
    btn.disabled=true; err.style.color="var(--muted)"; err.textContent="מעלה…";
    var path=P.id+"/client/"+newId()+fileExt(f.name);
    var u=await sb.storage.from("plans").upload(path,f,{contentType:f.type||"application/octet-stream"});
    if(u.error){ btn.disabled=false; err.style.color=""; err.textContent="ההעלאה נכשלה — נסו שוב"; return; }
    var amt=$("cfAmount").value;
    var r=await sb.from("client_files").insert({project_id:P.id,path:path,name:f.name,kind:$("cfKind").value,amount:amt===""?null:(+amt||0),note:$("cfNote").value.trim(),uploader_role:S.role});
    btn.disabled=false;
    if(r.error){ await sb.storage.from("plans").remove([path]); err.style.color=""; err.textContent="השמירה נכשלה — נסו שוב"; return; }
    err.textContent=""; $("cfFile").value=""; $("cfAmount").value=""; $("cfNote").value="";
    loadClientFiles(P);
  };
  loadClientFiles(P);
}
