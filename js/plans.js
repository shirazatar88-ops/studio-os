/* סטודיו שירז עטר · תוכניות עבודה */
function filesCell(p,i,editable){
  var h=(p.files||[]).map(function(f,j){
    return '<span class="fchip"><a data-file="'+esc(f.path)+'" title="'+esc(fmtDate(f.at))+'">'+esc(f.name)+'</a>'+
           (editable?'<button class="delx" aria-label="מחיקה" data-delfile="'+i+':'+j+'">×</button>':'')+'</span>';
  }).join("");
  if(editable) h+='<label class="btn ghost sm upl">+ קובץ<input type="file" data-upl="'+i+'" accept=".pdf,.png,.jpg,.jpeg,.dwg,.dxf" hidden></label>';
  return h||'<span class="hint" style="margin:0">—</span>';
}
function plansTable(P,editable){
  var r='<table class="wide"><tr><th>תכנית</th><th>גרסה</th><th>עודכן</th><th>סטטוס</th><th>מאושר לביצוע</th><th>קבצים</th>'+(editable?'<th></th>':'')+'</tr>';
  P.plans.forEach(function(p,i){
    var lbl={done:"הושלם",prog:"בתהליך",todo:"לביצוע"}[p.status]||"לביצוע", ver=+p.ver||1;
    if(editable){
      r+='<tr'+(p.approved?' class="approved"':'')+'><td><input class="ipt" style="min-width:170px" data-pfield="nm" data-i="'+i+'" value="'+esc(p.nm)+'"></td>'+
         '<td style="white-space:nowrap">V <input class="ipt" style="width:58px;display:inline-block" type="number" min="1" aria-label="מספר גרסה" data-pver="'+i+'" value="'+ver+'"></td>'+
         '<td><input class="ipt" style="width:150px" type="date" aria-label="תאריך עדכון" data-pupd="'+i+'" value="'+esc(p.updated||"")+'"></td>'+
         '<td><span class="tag '+esc(p.status)+'" data-plan="'+i+'">'+lbl+'</span></td>'+
         '<td><label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-pappr="'+i+'"'+(p.approved?' checked':'')+'>'+(p.approved?'<span class="tag ro okb">מאושר לביצוע</span>':'<span style="color:var(--muted);font-size:12.5px">לא מאושר</span>')+'</label></td>'+
         '<td>'+filesCell(p,i,true)+'</td>'+
         '<td><button class="delx" aria-label="מחיקה" data-delplan="'+i+'">×</button></td></tr>';
    } else {
      r+='<tr'+(p.approved?' class="approved"':'')+'><td>'+esc(p.nm)+'</td><td style="white-space:nowrap">V'+ver+'</td><td style="white-space:nowrap">'+esc(fmtDate(p.updated))+'</td>'+
         '<td><span class="tag ro '+esc(p.status)+'">'+lbl+'</span></td>'+
         '<td>'+(p.approved?'<span class="tag ro okb">מאושר לביצוע · V'+ver+'</span>':'<span style="color:var(--muted);font-size:12.5px">טרם אושר</span>')+'</td>'+
         '<td>'+filesCell(p,i,false)+'</td></tr>';
    }
  });
  r+='</table>';
  if(editable) r+='<div class="addrow"><button class="btn ghost sm" id="addPlan">+ הוסף תכנית</button></div>';
  return r;
}
