/* סטודיו שירז עטר · שלבים, שלבי תשלום וספקים בפרויקט */
/* ===== shared tables ===== */
function stagesHtml(P,editable){
  return P.stages.map(function(s,i){
    return '<div class="stage"><div class="row"><span class="nm">'+esc(s.nm)+'</span>'+
      (editable? '<span style="display:flex;align-items:center;gap:8px"><input class="rng" type="range" min="0" max="100" step="5" value="'+(+s.pct||0)+'" data-stage="'+i+'"><span style="width:38px;text-align:left">'+(+s.pct||0)+'%</span></span>'
               : '<span>'+(+s.pct||0)+'%</span>')+
      '</div><div class="bar"><i style="width:'+(+s.pct||0)+'%"></i></div></div>';
  }).join("") || '<div class="hint">אין שלבים עדיין.</div>';
}
function paymentsTable(P,editable){
  var r='<table><tr><th>אבן דרך</th><th>סכום</th>'+(editable?'<th>תאריך יעד</th>':'')+'<th>סטטוס</th>'+(editable?'<th></th>':'')+'</tr>';
  P.payments.forEach(function(p,i){
    r+='<tr><td>'+(editable?'<input class="ipt" data-payf="title" data-i="'+i+'" value="'+esc(p.title)+'">':esc(p.title))+'</td>'+
       '<td>'+(editable?'<input class="ipt" style="width:100px" type="number" data-payf="amount" data-i="'+i+'" value="'+(+p.amount||0)+'">':'<span class="money">'+money(p.amount)+'</span>')+'</td>'+
       (editable?'<td><input class="ipt" style="width:150px" type="date" aria-label="תאריך יעד לתשלום" data-payf="due" data-i="'+i+'" value="'+esc(p.due||"")+'"></td>':'')+
       '<td><span class="tag '+(p.paid?'ok':'no')+(editable?'':' ro')+'"'+(editable?' data-pay="'+i+'"':'')+'>'+(p.paid?'שולם':'ממתין')+'</span></td>'+
       (editable?'<td><button class="delx" aria-label="מחיקה" data-delpay="'+i+'">×</button></td>':'')+'</tr>';
  });
  if(!editable){
    var paid=P.payments.filter(function(p){return p.paid;}).reduce(function(a,b){return a+(+b.amount||0);},0);
    var tot=P.payments.reduce(function(a,b){return a+(+b.amount||0);},0);
    r+='<tr style="font-weight:800"><td>שולם עד כה</td><td class="money">'+money(paid)+'</td><td></td></tr>'+
       '<tr style="font-weight:700"><td>יתרה</td><td class="money">'+money(tot-paid)+'</td><td></td></tr>';
  }
  r+='</table>';
  if(editable) r+='<div class="addrow"><button class="btn ghost sm" id="addPay">+ הוסף אבן דרך</button></div>';
  return r;
}
function supVisible(s){ return s.show===true || (s.show!==false && s.status==="ok"); }
function suppliersTable(P,editable){
  var r='<table><tr><th>ספק</th><th>תחום</th><th>סטטוס</th>'+(editable?'<th>גלוי ללקוח</th><th>הערה (פנימי)</th><th></th>':'')+'</tr>';
  P.suppliers.forEach(function(s,i){
    var lbl={ok:"סגור",wait:"בתהליך",no:"לא סגור"}[s.status]||"לא סגור";
    if(editable){
      var on=supVisible(s);
      r+='<tr><td><input class="ipt" data-sfield="nm" data-i="'+i+'" value="'+esc(s.nm)+'"></td>'+
         '<td><input class="ipt" data-sfield="trade" data-i="'+i+'" value="'+esc(s.trade)+'"></td>'+
         '<td><span class="tag '+esc(s.status)+'" data-sup="'+i+'">'+lbl+'</span></td>'+
         '<td><button class="switch'+(on?' on':'')+'" role="switch" aria-checked="'+(on?'true':'false')+'" aria-label="גלוי ללקוח" data-sshow="'+i+'"><span class="knob" aria-hidden="true"></span>'+(on?'גלוי':'מוסתר')+'</button></td>'+
         '<td><input class="ipt" data-sfield="note" data-i="'+i+'" value="'+esc(s.note)+'"></td>'+
         '<td><button class="delx" aria-label="מחיקה" data-delsup="'+i+'">×</button></td></tr>';
    } else {
      r+='<tr><td>'+esc(s.nm)+'</td><td>'+esc(s.trade)+'</td><td><span class="tag ro '+esc(s.status)+'">'+lbl+'</span></td></tr>';
    }
  });
  r+='</table>';
  if(editable) r+='<div class="addrow"><button class="btn ghost sm" id="addSup">+ הוסף ספק</button></div>';
  return r;
}
