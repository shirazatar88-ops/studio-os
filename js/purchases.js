/* סטודיו שירז עטר · מעקב רכישות וחומרים */
/* ===== client ===== */
var FCAT=["ריצוף","סניטריה","תאורה","ריהוט","אחר"];
var FSL={pick:"לבחירה",chosen:"נבחר",ordered:"הוזמן",delivered:"סופק לשטח"}, FSC={pick:"todo",chosen:"wait",ordered:"prog",delivered:"ok"};
function ffeRisk(P,x){
  var st=FSL[x.status]?x.status:"pick"; if(st==="delivered") return null;
  var dl=daysLeft(P.shoppingDeadline), eta=x.eta?daysLeft(x.eta):null;
  if(st==="ordered") return (eta!=null&&eta<0)?{bad:true,txt:"אספקה באיחור של "+(-eta)+" ימים"}:null;
  if(eta!=null&&eta<0) return {bad:true,txt:"תאריך האספקה עבר ועוד לא הוזמן"};
  if(dl!=null&&dl<0) return {bad:true,txt:"עבר יעד הרכישות ועוד לא הוזמן"};
  if(dl!=null&&dl<=7) return {bad:false,txt:"עלול להתעכב · יעד הרכישות בעוד "+dl+" ימים"};
  return null;
}
function ffeTable(P,editable){
  var L=P.ffe||[], dl=daysLeft(P.shoppingDeadline);
  var cnt={pick:0,chosen:0,ordered:0,delivered:0}; L.forEach(function(x){ cnt[FSL[x.status]?x.status:"pick"]++; });
  var r='<div class="hint" style="margin:0 0 10px">'+(P.shoppingDeadline?'יעד הרכישות: <b>'+esc(fmtDate(P.shoppingDeadline))+'</b>'+(dl!=null?' ('+(dl<0?'עבר':'בעוד '+dl+' ימים')+')':'')+' · ':'')+
        'לבחירה '+cnt.pick+' · נבחר '+cnt.chosen+' · הוזמן '+cnt.ordered+' · סופק '+cnt.delivered+'</div>';
  if(!L.length&&!editable) return r;
  r+='<table class="wide"><tr><th>קטגוריה</th><th>פריט</th><th>ספק</th><th>סטטוס</th><th>אספקה משוערת</th><th>התראה</th>'+(editable?'<th>שולם ע״י הלקוח</th><th>הערה (פנימי)</th><th></th>':'')+'</tr>';
  L.forEach(function(x,i){
    var st=FSL[x.status]?x.status:"pick", k=ffeRisk(P,x);
    var warn=k?'<span class="tag ro '+(k.bad?'no':'wait')+'">'+esc(k.txt)+'</span>':'';
    if(editable){
      r+='<tr><td><select class="ipt" aria-label="קטגוריה" data-ff="cat" data-i="'+i+'">'+FCAT.map(function(c){return '<option'+(c===x.cat?' selected':'')+'>'+c+'</option>';}).join("")+'</select></td>'+
         '<td><input class="ipt" style="min-width:160px" aria-label="פריט" data-ff="item" data-i="'+i+'" value="'+esc(x.item)+'"></td>'+
         '<td><input class="ipt" style="min-width:110px" aria-label="ספק" data-ff="supplier" data-i="'+i+'" value="'+esc(x.supplier)+'"></td>'+
         '<td><span class="tag '+FSC[st]+'" data-ffst="'+i+'">'+FSL[st]+'</span></td>'+
         '<td><input class="ipt" style="width:150px" type="date" aria-label="תאריך אספקה משוער" data-ff="eta" data-i="'+i+'" value="'+esc(x.eta||"")+'"></td>'+
         '<td>'+warn+'</td>'+
         '<td style="text-align:center"><input type="checkbox" aria-label="שולם על ידי הלקוח — מוצג ללקוח" data-ffpaid="'+i+'"'+(x.paid?' checked':'')+'></td>'+
         '<td><input class="ipt" style="min-width:130px" aria-label="הערה פנימית" data-ff="note" data-i="'+i+'" value="'+esc(x.note)+'"></td>'+
         '<td><button class="delx" aria-label="מחיקה" data-delff="'+i+'">×</button></td></tr>';
    } else {
      r+='<tr><td>'+esc(x.cat)+'</td><td>'+esc(x.item)+'</td><td>'+esc(x.supplier)+'</td><td><span class="tag ro '+FSC[st]+'">'+FSL[st]+'</span></td><td style="white-space:nowrap">'+esc(fmtDate(x.eta))+'</td><td>'+warn+'</td></tr>';
    }
  });
  r+='</table>';
  if(editable) r+='<div class="addrow"><button class="btn ghost sm" id="addFf">+ הוסף פריט</button></div><div class="hint">לחיצה על התגית: לבחירה ← נבחר ← הוזמן ← סופק לשטח. התראה מופיעה כשפריט לא הוזמן ויעד הרכישות קרוב או עבר, או כשאספקה מאחרת. הלקוח רואה רק פריטים שסומנו ״שולם ע״י הלקוח״; ההערות פנימיות תמיד.</div>';
  return r;
}
function wireFfe(P){
  var a=$("addFf"); if(!a) return;
  function re(){ save(P); renderAdmin(); }
  a.onclick=function(){ P.ffe.push({cat:"ריצוף",item:"",supplier:"",status:"pick",eta:"",note:""}); re(); };
  document.querySelectorAll('[data-ff]').forEach(function(el){ el.onchange=function(){ P.ffe[+el.dataset.i][el.dataset.ff]=el.value; if(el.dataset.ff==="eta") re(); else save(P); }; });
  document.querySelectorAll('[data-ffst]').forEach(function(el){ el.onclick=function(){ var x=P.ffe[+el.dataset.ffst]; x.status=({pick:"chosen",chosen:"ordered",ordered:"delivered",delivered:"pick"})[FSL[x.status]?x.status:"pick"]; re(); }; });
  document.querySelectorAll('[data-ffpaid]').forEach(function(el){ el.onchange=function(){ P.ffe[+el.dataset.ffpaid].paid=el.checked; save(P); }; });
  document.querySelectorAll('[data-delff]').forEach(function(el){ el.onclick=function(){ P.ffe.splice(+el.dataset.delff,1); re(); }; });
}
