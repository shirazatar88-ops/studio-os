/* סטודיו שירז עטר · הפעלה */
/* ===== boot ===== */
var recovering=false;
sb.auth.onAuthStateChange(function(ev){ if(ev==="PASSWORD_RECOVERY"){ recovering=true; renderNewPass(); } });
sb.auth.getSession().then(function(r){
  if(recovering) return;
  if(r.data&&r.data.session) enter(); else renderLogin();
});
window.addEventListener("beforeunload",function(){ if(Object.keys(pending).length) flush(); });

if("serviceWorker" in navigator){
  window.addEventListener("load",function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });
}
