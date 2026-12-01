/* סטודיו שירז עטר · התאמה לטלפון */
/* ===== mobile: turn wide tables into stacked cards ===== */
function labelTables(){
  var tables=app.querySelectorAll("table:not([data-lbl])");
  for(var i=0;i<tables.length;i++){
    var t=tables[i]; t.setAttribute("data-lbl","1");
    var rows=t.rows; if(!rows||!rows.length) continue;
    var hs=rows[0].querySelectorAll("th"); if(hs.length<3) continue;   // small 2-column tables stay as they are
    var labels=[].map.call(hs,function(h){ return h.textContent.trim(); });
    rows[0].classList.add("hrow"); t.classList.add("stack");
    for(var r=1;r<rows.length;r++){ var cs=rows[r].cells; for(var c=0;c<cs.length;c++){ if(!cs[c].hasAttribute("data-label")) cs[c].setAttribute("data-label",labels[c]||""); } }
  }
}
if(window.MutationObserver){
  var lblQueued=false;
  new MutationObserver(function(){ if(lblQueued) return; lblQueued=true; (window.requestAnimationFrame||setTimeout)(function(){ lblQueued=false; labelTables(); }); }).observe(app,{childList:true,subtree:true});
}
