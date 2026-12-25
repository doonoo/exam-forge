/* Load after all features have installed their progress defaults. The in-browser
   save and old prefixed codes stay compatible. Downloaded files carry an exam ID. */
const PREVIOUS_SAVE=KEY+":before-restore";
let saveWarning="",unreadableSave=false,pendingRestore=null;
function storageNotice(message){
  const changed=saveWarning!==message;
  saveWarning=message;
  const badge=document.getElementById("sync"),label=document.getElementById("storageStatus");
  if(badge){
    badge.textContent=message?"⚠ Unsaved":"💾 Device";
    badge.title=message||"Saved on this device only";
  }
  if(label)label.textContent=message;
  if(changed&&message)toast(esc(message));
}
function persistProgress(){
  if(unreadableSave)return false;
  try{
    S.t=Date.now();
    localStorage.setItem(KEY,JSON.stringify(S));
    if(saveWarning)storageNotice("");
    return true;
  }catch{
    storageNotice("Progress is only in memory. Download a backup before leaving.");
    return false;
  }
}
function checkedProgress(data){
  const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  const count=x=>Number.isSafeInteger(x)&&x>=0;
  const percent=x=>count(x)&&x<=100;
  const text=x=>typeof x==="string";
  function requireValid(ok){if(!ok)throw new Error("Incomplete or invalid progress data.")}
  // Merge defaults into older saves. Check nested settings before the UI reads them.
  function merge(defaults,value){
    if(Array.isArray(defaults)){requireValid(Array.isArray(value));return value}
    if(!object(defaults)){
      requireValid(typeof defaults===typeof value);
      if(typeof value==="number")requireValid(Number.isFinite(value)&&value>=0);
      return value;
    }
    requireValid(object(value));
    const result={...defaults};
    for(const [k,v] of Object.entries(value)){
      requireValid(!["__proto__","constructor","prototype"].includes(k));
      result[k]=Object.hasOwn(defaults,k)?merge(defaults[k],v):v;
    }
    return result;
  }
  requireValid(object(data)&&data.v===1&&count(data.xp)&&object(data.daily)&&
    object(data.dom)&&object(data.obj)&&Array.isArray(data.miss)&&Array.isArray(data.exams));
  const state=merge(fresh(),data);
  const values=(group,valid)=>requireValid(Object.values(group).every(valid));
  for(const group of [state.dom,state.obj])values(group,v=>object(v)&&count(v.a)&&count(v.c)&&v.c<=v.a);
  for(const group of [state.labs,state.cases,state.clab,state.nlab,state.tbf])values(group,v=>object(v)&&count(v.stars)&&v.stars<=3);
  for(const group of [state.daily,state.dchal])requireValid(count(group.streak)&&count(group.best));
  for(const group of [state.simBest,state.rh])values(group,percent);
  for(const group of [state.ach,state.studied,state.clabReal,state.tbfReal,state.seen,state.bm])values(group,count);
  values(state.fc,v=>object(v)&&count(v.b)&&v.b<=4&&count(v.due));
  values(state.tut,v=>object(v)&&percent(v.p)&&count(v.t));
  values(state.bfWhy.last,v=>object(v)&&percent(v.pct)&&count(v.t));
  values(state.cf,v=>object(v)&&count(v.n)&&count(v.ok)&&v.ok<=v.n);
  values(state.exams,v=>object(v)&&["mock","boss"].includes(v.k)&&percent(v.p)&&count(v.t));
  values(state.miss,v=>object(v)&&text(v.key)&&count(v.box)&&v.box<GRAD&&count(v.due));
  values(state.q.list,v=>object(v)&&text(v.id)&&text(v.t)&&count(v.n)&&count(v.g)&&v.g>0);
  requireValid(count(state.freezes)&&state.freezes<=2&&state.wgoal>0&&state.ui.fs>0&&state.ui.fs<=3);
  for(const k of ["fcCount","chests","spBest"])if(k in state)requireValid(count(state[k]));
  return state;
}
function backupFile(){return {format:"exam-forge",version:1,examId:EXAM.id,progress:S}}
function backupCode(){return EXAM.codePrefix+":"+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function readBackup(input){
  const raw=String(input||"").trim();
  const code=raw.match(/^([A-Za-z0-9_-]+):(.+)$/);
  if(code&&code[1]!==EXAM.codePrefix)throw new Error("This code belongs to a different exam.");
  const data=JSON.parse(code?decodeURIComponent(escape(atob(code[2]))):raw);
  const wrapped=data&&typeof data==="object"&&("format" in data||"examId" in data||"progress" in data);
  if(wrapped){
    if(data.format!=="exam-forge"||data.version!==1)throw new Error("Unsupported backup format or version.");
    if(data.examId!==EXAM.id)throw new Error("This file belongs to a different exam.");
  }
  return {state:checkedProgress(wrapped?data.progress:data),legacy:!wrapped&&!code};
}
function parseBackup(input){return readBackup(input).state}
function hasPreviousSave(){try{return !!localStorage.getItem(PREVIOUS_SAVE)}catch{return false}}
function restoreMessage(message){
  const label=document.getElementById("bkmsg");
  if(label)label.textContent=message;
}
function restoreAsk(undo=false){
  pendingRestore=null;
  try{
    pendingRestore=undo?{state:checkedProgress(JSON.parse(localStorage.getItem(PREVIOUS_SAVE))),legacy:false}:
      readBackup(document.getElementById("rcode").value);
  }catch(error){
    restoreMessage(error instanceof SyntaxError?"That is not a valid backup.":error.message);
    return;
  }
  const {state,legacy}=pendingRestore;
  const exam=esc(EXAM.title+" ("+EXAM.code+")");
  const warning=legacy?
    '<p>This older file has no exam identifier. Check the original filename before continuing.</p>'+
    '<label><input id="legacyConfirm" type="checkbox"> I verified this backup is for '+exam+'.</label>':
    '<p class="sub">Source: '+(undo?"previous local save for ":"backup for ")+exam+'</p>';
  document.getElementById("modal").innerHTML='<div class="modal"><div class="card">'+
    '<h3>Replace progress for '+exam+'?</h3>'+warning+
    '<p>Current progress is '+S.xp.toLocaleString()+' XP. Restoring will replace it with '+state.xp.toLocaleString()+
    ' XP. One previous save will be kept on this device.</p>'+
    '<div class="row"><button class="btn" onclick="doRestore()">Restore</button>'+
    '<button class="btn ghost" onclick="pendingRestore=null;closeModal()">Cancel</button></div></div></div>';
}
function doRestore(){
  if(!pendingRestore)return;
  if(pendingRestore.legacy&&!document.getElementById("legacyConfirm")?.checked){
    toast("Verify the exam before restoring this older file.");return;
  }
  const next=pendingRestore.state;
  let previous,wrote=false;
  try{
    previous=unreadableSave?localStorage.getItem(KEY):JSON.stringify(S);
    const serialized=JSON.stringify(next);
    localStorage.setItem(PREVIOUS_SAVE,previous);
    if(localStorage.getItem(PREVIOUS_SAVE)!==previous)throw new Error("Snapshot failed");
    localStorage.setItem(KEY,serialized);
    wrote=true;
    if(localStorage.getItem(KEY)!==serialized)throw new Error("Write verification failed");
  }catch{
    if(wrote)try{localStorage.setItem(KEY,previous)}catch{}
    pendingRestore=null;closeModal();
    restoreMessage("Restore failed. Your current session is unchanged. Check available storage and download a backup.");
    return;
  }
  S=next;R=null;unreadableSave=false;pendingRestore=null;
  if(typeof clearMock==="function")clearMock();
  closeModal();storageNotice("");hud();home();
  if(!saveWarning)toast("✔ Progress restored");
}
function loadProgress(){
  let raw;
  try{
    raw=localStorage.getItem(KEY);
    if(raw)S=checkedProgress(JSON.parse(raw));
  }catch{
    unreadableSave=!!raw;
    storageNotice(unreadableSave?"Could not read the old save. Automatic saving is paused to preserve it. Restore a valid backup.":
      "Device storage unavailable. Download a backup before leaving.");
  }
}
function resetProgress(){unreadableSave=false;pendingRestore=null;S=fresh();R=null;if(typeof clearMock==="function")clearMock();if(typeof nwForget==="function")nwForget();save();closeModal();hud();home()}
loadProgress();
try{fxApplyBg()}catch{}
