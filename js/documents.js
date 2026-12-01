/* סטודיו שירז עטר · מסמכי הפרויקט */
function newId(){ return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now()+"-"+Math.random().toString(36).slice(2)); }
function fileExt(n){ return (n.match(/\.[A-Za-z0-9]{1,8}$/)||[""])[0].toLowerCase(); }
function docsHtml(P,editable){
  var r='';
  if(!P.docs.length) r+='<div class="hint" style="margin:0 0 8px">אין מסמכים עדיין.</div>';
  else { r+='<table><tr><th>מסמך</th><th>תאריך</th>'+(editable?'<th>נראות</th><th></th>':'')+'</tr>';
    P.docs.forEach(function(f,j){
      r+='<tr><td><a class="plink" data-file="'+esc(f.path)+'">'+esc(f.name)+'</a></td><td>'+esc(fmtDate(f.at))+'</td>'+
         (editable?'<td><span class="tag ro '+(f.internal?'todo':'ok')+'">'+(f.internal?'פנימי':'גלוי ללקוח')+'</span></td><td><button class="delx" aria-label="מחיקה" data-deldoc="'+j+'">×</button></td>':'')+'</tr>';
    });
    r+='</table>'; }
  if(editable) r+='<div class="addrow"><label class="btn ghost sm upl">+ מסמך ללקוח<input type="file" data-dupl="pub" hidden></label> '+
                  '<label class="btn ghost sm upl">+ מסמך פנימי<input type="file" data-dupl="int" hidden></label></div>'+
                  '<div class="hint">"מסמך ללקוח" (חוזה, הצעה מאושרת, הדמיה) מופיע גם בצג הלקוח. "מסמך פנימי" נשאר אצלך בלבד. עד 50MB לקובץ.</div>';
  return r;
}
