/* סטודיו שירז עטר · תקציב */
var BL={commit:"מחויב",offer:"בהצעה",est:"הערכה"}, BC={commit:"ok",offer:"wait",est:"todo"};
function budgetSums(P){
  var s={commit:0,offer:0,est:0,paid:0};
  P.budgetLines.forEach(function(l){ var k=BL[l.status]?l.status:"est"; s[k]+=(+l.amount||0); s.paid+=(+l.paid||0); });
  s.total=s.commit+s.offer+s.est; return s;
}
function budgetTable(P){
  var r='<table><tr><th>פריט / ספק</th><th>סכום כולל מע״מ</th><th>שולם</th><th>יתרה</th><th>סטטוס</th><th>הצג ללקוח</th><th></th></tr>';
  P.budgetLines.forEach(function(l,i){
    var k=BL[l.status]?l.status:"est";
    r+='<tr><td><input class="ipt" data-bf="nm" data-i="'+i+'" value="'+esc(l.nm)+'"></td>'+
       '<td><input class="ipt" style="width:110px" type="number" data-bf="amount" data-i="'+i+'" value="'+(+l.amount||0)+'"></td>'+
       '<td><input class="ipt" style="width:110px" type="number" data-bf="paid" data-i="'+i+'" value="'+(+l.paid||0)+'"></td>'+
       '<td class="money">'+money((+l.amount||0)-(+l.paid||0))+'</td>'+
       '<td><span class="tag '+BC[k]+'" data-bstat="'+i+'">'+BL[k]+'</span></td>'+
       '<td style="text-align:center"><input type="checkbox" aria-label="הצג ללקוח" data-bshow="'+i+'"'+(l.show?' checked':'')+'></td>'+
       '<td><button class="delx" aria-label="מחיקה" data-delbl="'+i+'">×</button></td></tr>';
  });
  var s=budgetSums(P);
  r+='</table><div class="addrow"><button class="btn ghost sm" id="addBL">+ הוסף שורת תקציב</button></div>'+
     '<table style="margin-top:14px"><tr><td>מחויב (חוזים / נסגר)</td><td class="money">'+money(s.commit)+'</td></tr>'+
     '<tr><td>בהצעות מחיר</td><td class="money">'+money(s.offer)+'</td></tr>'+
     '<tr><td>הערכות</td><td class="money">'+money(s.est)+'</td></tr>'+
     '<tr style="font-weight:800"><td>סה״כ צפי פרויקט</td><td class="money">'+money(s.total)+'</td></tr>'+
     '<tr><td>שולם עד כה</td><td class="money">'+money(s.paid)+'</td></tr>'+
     '<tr style="font-weight:700"><td>יתרה לתשלום</td><td class="money">'+money(s.total-s.paid)+'</td></tr></table>';
  return r;
}
