/* סטודיו שירז עטר · משימות */
var PL={hi:"גבוהה",mid:"רגילה",lo:"נמוכה"}, PC={hi:"no",mid:"wait",lo:"todo"};
var CATL={calls:"שיחות ותיאומים",plans:"תוכניות לביצוע",approvals:"אישורים ותקציב"}, CATC={calls:"wait",plans:"todo",approvals:"ok"};
var WAITL={"":"—",client:"ממתין ללקוח",supplier:"ממתין לספק"};
function taskCat(t){
  if(CATL[t.cat]) return t.cat;
  var x=t.t||"";
  if(/תכני|תוכני|פריס|שרטוט|גרסה|דלת קו אפס/.test(x)) return "plans";
  if(/אישור|לאשר|תקציב|תשלום|חשבונית|קבלה|חוזה|הסכם/.test(x)) return "approvals";
  return "calls";
}
function tasksTable(P){
  var r='<table><tr><th style="width:34px"></th><th>משימה</th><th>סוג עבודה</th><th>ממתין ל</th><th>עדיפות</th><th>תאריך יעד</th><th></th></tr>';
  P.tasks.forEach(function(t,i){
    var k=PL[t.pri]?t.pri:"mid", c=taskCat(t), w=WAITL[t.wait]?t.wait:"";
    r+='<tr'+(t.done?' style="opacity:.5"':'')+'><td><input type="checkbox" aria-label="סימון כבוצע" data-tdone="'+i+'"'+(t.done?' checked':'')+'></td>'+
       '<td><input class="ipt" style="min-width:220px'+(t.done?';text-decoration:line-through':'')+'" data-tf="t" data-i="'+i+'" value="'+esc(t.t)+'"></td>'+
       '<td><span class="tag '+CATC[c]+'" data-tcat="'+i+'">'+CATL[c]+'</span></td>'+
       '<td><span class="tag '+(w?'no':'todo')+'" data-twait="'+i+'">'+WAITL[w]+'</span></td>'+
       '<td><span class="tag '+PC[k]+'" data-tpri="'+i+'">'+PL[k]+'</span></td>'+
       '<td><input class="ipt" style="width:150px" type="date" data-tf="due" data-i="'+i+'" value="'+esc(t.due||"")+'"></td>'+
       '<td><button class="delx" aria-label="מחיקה" data-deltask="'+i+'">×</button></td></tr>';
  });
  r+='</table><div class="addrow"><button class="btn ghost sm" id="addTask">+ הוסף משימה</button></div>'+
     '<div class="hint">"סוג עבודה" קובע באיזה בלוק המשימה תופיע ב"הבוקר שלי" (נקבע אוטומטית לפי הנוסח, ואפשר לשנות בלחיצה). "ממתין ל" משמש לסינון שם.</div>';
  return r;
}
