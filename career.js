const CAREER_KEY="ba_career_v1";
const careerDefaults={money:250,trips:0,distanceKm:0,totalFare:0,charges:0,upgrades:{body:"stock",efficiency:0}};
let career={...careerDefaults,upgrades:{...careerDefaults.upgrades}};
let previousRunDistance=0,lastPersistedDistance=0,lastOver=false;

function loadCareer(){
  try{
    const saved=JSON.parse(localStorage.getItem(CAREER_KEY)||"{}");
    career={...careerDefaults,...saved,upgrades:{...careerDefaults.upgrades,...(saved.upgrades||{})}};
    for(const key of ["money","trips","distanceKm","totalFare","charges"]) {
      if(!Number.isFinite(career[key])||career[key]<0) career[key]=careerDefaults[key];
    }
  }catch{career={...careerDefaults,upgrades:{...careerDefaults.upgrades}}}
}
function saveCareer(){
  try{localStorage.setItem(CAREER_KEY,JSON.stringify(career));return true}
  catch(error){console.warn("Career save failed:",error);return false}
}
function bn(n){return Math.max(0,Math.round(n)).toString().replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d])}
function money(){return "৳"+bn(career.money)}
function addToast(message){
  const node=document.getElementById("toast");if(!node)return;
  node.textContent=message;node.classList.add("show");
}
function renderCareer(){
  const values={careerMoney:money(),careerTrips:bn(career.trips),careerDistance:career.distanceKm.toFixed(1)+" km",
    newsTrips:bn(career.trips),newsFare:money(),newsDistance:career.distanceKm.toFixed(1)+" km"};
  for(const [id,value] of Object.entries(values)){const node=document.getElementById(id);if(node)node.textContent=value}
}
function openCareer(){document.getElementById("careerPanel")?.classList.remove("hidden")}
function closeCareer(){document.getElementById("careerPanel")?.classList.add("hidden")}
function saveCurrent(){
  const state=window.__GAME_STATE__;
  if(state) syncDistance(state.distanceMeters||0);
  if(saveCareer())addToast("ক্যারিয়ার সংরক্ষণ হয়েছে।");
  renderCareer();
}
function loadIntoGame(){loadCareer();renderCareer();addToast("সংরক্ষিত ক্যারিয়ার লোড হয়েছে।")}
function resetCareer(){
  career={...careerDefaults,upgrades:{...careerDefaults.upgrades}};
  previousRunDistance=window.__GAME_STATE__?.distanceMeters||0;
  lastPersistedDistance=0;saveCareer();renderCareer();addToast("ক্যারিয়ার ডেটা রিসেট হয়েছে।");
}
function showNewspaper(){
  const title=document.getElementById("newsHeadline"),body=document.getElementById("newsBody");
  if(title)title.textContent=career.trips>=10?"ঢাকার পথে অভিজ্ঞ আলেফ চালক":"আজকের শহরে নতুন আলেফ চালকের যাত্রা";
  if(body)body.textContent=career.trips
    ?`মোট ${bn(career.trips)}টি যাত্রীযাত্রা সম্পন্ন। মোট আয় ${money()}। নিরাপদে চালানোই আজকের প্রধান খবর।`
    :"আজকের যাত্রা ছিল প্রথম অধ্যায়। আগামী ট্রিপে আরও দূর যেতে হবে।";
  renderCareer();document.getElementById("newspaperPanel")?.classList.remove("hidden");
}
function closeNewspaper(){document.getElementById("newspaperPanel")?.classList.add("hidden")}
function syncDistance(runMeters){
  if(!Number.isFinite(runMeters)||runMeters<0)return;
  if(runMeters<previousRunDistance) previousRunDistance=0;
  const delta=Math.max(0,runMeters-previousRunDistance);
  if(delta>0){career.distanceKm+=delta/1000;previousRunDistance=runMeters}
  if(career.distanceKm*1000-lastPersistedDistance>=50){
    if(saveCareer())lastPersistedDistance=career.distanceKm*1000;
  }
}
function recordCompletedTrip(event){
  const meters=Number(event.detail?.distanceMeters);
  if(!Number.isFinite(meters)||meters<0)return;
  const tripKm=meters/1000;
  const fare=Math.round(80+tripKm*12);
  career.money+=fare;career.totalFare+=fare;career.trips++;
  renderCareer();saveCareer();
  addToast(`ভাড়া ৳${bn(fare)} · ${tripKm.toFixed(2)} km`);
}
function tickCareer(){
  const state=window.__GAME_STATE__;if(!state)return;
  syncDistance(state.distanceMeters||0);
  if(state.over&&!lastOver){saveCareer();showNewspaper()}
  lastOver=state.over;
}
function bootCareer(){
  loadCareer();renderCareer();
  document.getElementById("career")?.addEventListener("click",openCareer);
  document.getElementById("careerClose")?.addEventListener("click",closeCareer);
  document.getElementById("saveCareer")?.addEventListener("click",saveCurrent);
  document.getElementById("loadCareer")?.addEventListener("click",loadIntoGame);
  document.getElementById("resetCareer")?.addEventListener("click",resetCareer);
  document.getElementById("newspaperClose")?.addEventListener("click",closeNewspaper);
  document.getElementById("newspaperAgain")?.addEventListener("click",()=>{
    closeNewspaper();document.getElementById("again")?.click();
    previousRunDistance=0;lastOver=false;
  });
  window.addEventListener("ba:trip-complete",recordCompletedTrip);
  window.setInterval(tickCareer,250);
}
const careerBootTimer=window.setInterval(()=>{
  if(window.__GAME_READY__){window.clearInterval(careerBootTimer);bootCareer()}
},50);
