/* סטודיו שירז עטר · שכבת הנתונים: כל נושא בטבלה משלו (משימות, תקציב, תכניות, רכישות, יומן…) */
// key in the project object -> table + field/column map. n = nullable column (empty value is stored as null)
var TABLES={
  stages:     {t:"project_stages",    f:{nm:"name",pct:"pct"}},
  payments:   {t:"fee_payments",      f:{title:"title",amount:"amount",due:"due_date",paid:"paid"}, n:["due_date"]},
  suppliers:  {t:"project_suppliers", f:{nm:"name",trade:"trade",status:"status",show:"show_client",note:"note"}, n:["show_client"]},
  plans:      {t:"project_plans",     f:{nm:"name",status:"status",ver:"version",updated:"updated_on",approved:"approved",files:"files"}, n:["updated_on"]},
  budgetLines:{t:"budget_lines",      f:{nm:"name",amount:"amount",paid:"paid",status:"status",show:"show_client"}},
  tasks:      {t:"tasks",             f:{t:"title",pri:"priority",due:"due_date",done:"done",cat:"category",wait:"waiting_on"}, n:["due_date","category","waiting_on"]},
  ffe:        {t:"purchases",         f:{cat:"category",item:"item",supplier:"supplier",status:"status",eta:"eta",paid:"paid_by_client",note:"note"}, n:["eta"]},
  journal:    {t:"journal_entries",   f:{date:"entry_date",title:"title",parts:"participants",decisions:"decisions",todos:"todos",text:"notes",sent:"sent_on",converted:"converted_on"}, n:["entry_date","sent_on","converted_on"]},
  docs:       {t:"project_documents", f:{path:"path",name:"name",at:"added_on",internal:"internal"}, n:["added_on"]}
};
var DEFAULTS={pct:0,amount:0,paid:0,version:1,status:null,priority:"mid",files:[],todos:[],approved:false,done:false,paid_by_client:false,internal:false,show_client:false};
var NUMERIC={pct:1,amount:1,version:1};
var SNAP={}; // last saved copy of every row, to send only what changed
function uuid(){
  if(window.crypto&&crypto.randomUUID) return crypto.randomUUID();
  var b=new Uint8Array(16); (window.crypto||window.msCrypto).getRandomValues(b); b[6]=(b[6]&15)|64; b[8]=(b[8]&63)|128;
  var h=Array.prototype.map.call(b,function(x){return ("0"+x.toString(16)).slice(-2);}).join("");
  return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
}
function rowToItem(key,r){
  var m=TABLES[key].f, o={_id:r.id};
  Object.keys(m).forEach(function(k){ var v=r[m[k]]; if(v===null||v===undefined) return; o[k]=v; });
  return o;
}
function itemToRow(key,P,it,i){
  var T=TABLES[key], m=T.f, nul=T.n||[];
  if(!it._id) it._id=uuid();
  var row={id:it._id, project_id:P.id, sort:i};
  Object.keys(m).forEach(function(k){
    var c=m[k], v=it[k];
    if(v===undefined||v===null||v===""){
      if(nul.indexOf(c)>=0) v=null;
      else if(c==="paid") v=(key==="payments")?false:0;
      else if(c==="status") v={suppliers:"no",plans:"todo",budgetLines:"est",ffe:"pick"}[key];
      else if(c in DEFAULTS) v=DEFAULTS[c];
      else v="";
    } else if(NUMERIC[c]||(c==="paid"&&key==="budgetLines")){ v=+v||0; if(c!=="amount"&&c!=="paid") v=Math.round(v); }
    row[c]=v;
  });
  return row;
}
async function loadAdmin(){
  var keys=Object.keys(TABLES);
  var res=await Promise.all([sb.from("projects").select("*").order("created_at",{ascending:true})].concat(
    keys.map(function(k){ return sb.from(TABLES[k].t).select("*").order("sort",{ascending:true}); })));
  for(var i=0;i<res.length;i++) if(res[i].error) throw res[i].error;
  SNAP={};
  S.projects=res[0].data.map(function(r){
    var P=fromRow({id:r.id,name:r.name,client_name:r.client_name,category:r.category,client_email:r.client_email,designer:r.designer,
                   shopping_deadline:r.shopping_deadline,data:{vis:(r.data||{}).vis||{},budgetLines:[]}});
    SNAP[P.id]={};
    keys.forEach(function(k,j){
      var rows=res[j+1].data.filter(function(x){return x.project_id===r.id;});
      P[k]=rows.map(function(x){ return rowToItem(k,x); });
      SNAP[P.id][k]={}; P[k].forEach(function(it,ix){ SNAP[P.id][k][it._id]=JSON.stringify(itemToRow(k,P,it,ix)); });
    });
    return P;
  });
}
async function saveProject(P){
  var r=await sb.from("projects").update(toRow(P)).eq("id",P.id); if(r.error) return false;
  var snap=SNAP[P.id]||(SNAP[P.id]={}), keys=Object.keys(TABLES);
  for(var j=0;j<keys.length;j++){
    var k=keys[j], T=TABLES[k], old=snap[k]||{}, now={}, changed=[];
    (P[k]||[]).forEach(function(it,i){ var row=itemToRow(k,P,it,i), s=JSON.stringify(row); now[row.id]=s; if(old[row.id]!==s) changed.push(row); });
    var gone=Object.keys(old).filter(function(id){ return !(id in now); });
    if(changed.length){ var u=await sb.from(T.t).upsert(changed); if(u.error) return false; }
    if(gone.length){ var d=await sb.from(T.t).delete().in("id",gone); if(d.error) return false; }
    snap[k]=now;
  }
  return true;
}
var flushing=Promise.resolve();
function flush(){ flushing=flushing.then(doFlush,doFlush); return flushing; }
async function doFlush(){
  var ids=Object.keys(pending), list=ids.map(function(k){return pending[k];}); pending={};
  for(var i=0;i<list.length;i++){
    var ok=false; try{ ok=await saveProject(list[i]); }catch(e){}
    if(!ok){ setStat("שגיאת שמירה — בדקי חיבור",true); for(var j=i;j<list.length;j++) if(!pending[list[j].id]) pending[list[j].id]=list[j]; return; }
  }
  setStat("נשמר ✓"); paintBell();
}
