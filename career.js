const CAREER_KEY="ba_career_v1";
const careerDefaults={money:250,trips:0,distanceKm:0,totalFare:0,charges:0,upgrades:{body:"stock",efficiency:0}};
let career={...careerDefaults};
let lastPassenger=false,lastBattery=100,lastOver=false;

function loadCareer(){
  try{
    const saved=JSON.parse(localStorage.getItem(CAREER_KEY)||"{}");
    career={...careerDefaults,...saved,upgrades:{...careerDefaults.upgrades,...(saved.upgrades||{})}};
  }catch{career={...careerDefaults,upgrades:{...careerDefaults.upgrades}}}
}
function saveCareer(){
  try{localStorage.setItem(CAREER_KEY,JSON.stringify(career));return true}catch{return false}
}
function bn(n){return Math.max(0,Math.round(n)).toString().replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d])}
function money(){return "৳"+bn(career.money)}
function addToast(msg){
  const t=document.getElementById("toast");if(!t)return;
  t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400);
}
function renderCareer(){
  const wallet=document.getElementById("wallet");if(wallet)wallet.textContent=money();
  const careerMoney=document.getElementById("careerMoney");if(careerMoney)careerMoney.textContent=money();
  const trips=document.getElementById("careerTrips");if(trips)trips.textContent=bn(career.trips);
  const distance=document.getElementById("careerDistance");if(distance)distance.textContent=career.distanceKm.toFixed(1)+" km";
}
function openCareer(){document.getElementById("careerPanel")?.classList.remove("hidden")}
function closeCareer(){document.getElementById("careerPanel")?.classList.add("hidden")}
function saveCurrent(){
  const s=window.__GAME_STATE__;if(!s)return;
  career.distanceKm=Math.max(career.distanceKm,(s.distanceMeters||0)/1000);
  saveCareer();renderCareer();addToast("ক্যারিয়ার সংরক্ষণ হয়েছে।");
}
function loadIntoGame(){loadCareer();renderCareer();addToast("ক্যারিয়ার ডেটা লোড হয়েছে।")}
function resetCareer(){
  career={...careerDefaults,upgrades:{...careerDefaults.upgrades}};
  saveCareer();renderCareer();addToast("ক্যারিয়ার ডেটা রিসেট হয়েছে।");
}
function showNewspaper(){
  const headline=career.trips>=10?"ঢাকার পথে অভিজ্ঞ আলেফ চালক":"আজকের শহরে নতুন আলেফ চালকের যাত্রা";
  const text=career.trips?(`মোট ${bn(career.trips)}টি যাত্রীযাত্রা সম্পন্ন। মোট আয় ${money()}। নিরাপদে চালানোই আজকের প্রধান খবর।`):"আজকের যাত্রা ছিল প্রথম অধ্যায়। আগামী ট্রিপে আরও দূর যেতে হবে।";
  const panel=document.getElementById("newspaperPanel"),title=document.getElementById("newsHeadline"),body=document.getElementById("newsBody");
  const nt=document.getElementById("newsTrips"),nf=document.getElementById("newsFare"),nd=document.getElementById("newsDistance");
  if(title)title.textContent=headline;if(body)body.textContent=text;if(nt)nt.textContent=bn(career.trips);if(nf)nf.textContent=money();if(nd)nd.textContent=career.distanceKm.toFixed(1)+" km";if(panel)panel.classList.remove("hidden");
}
function closeNewspaper(){document.getElementById("newspaperPanel")?.classList.add("hidden")}

function tickCareer(){
  const s=window.__GAME_STATE__;if(!s)return;
  career.distanceKm=Math.max(career.distanceKm,(s.distanceMeters||0)/1000);
  if(lastPassenger&&!s.passenger&&!s.over){
    const tripKm=Math.max(.8,((s.distanceMeters||0)-(s.tripStartDistance||0))/1000);
    const fare=Math.round(80+tripKm*12);
    career.money+=fare;career.totalFare+=fare;career.trips++;
    addToast(`ভাড়া ৳${bn(fare)} · ${tripKm.toFixed(1)} km`);
    renderCareer();saveCareer();
  }
  if(s.over&&!lastOver){saveCareer();setTimeout(showNewspaper,350)}
  lastPassenger=s.passenger;lastBattery=s.battery;lastOver=s.over;
}
loadCareer();
function bootCareer(){
  renderCareer();
  document.getElementById("career")?.addEventListener("click",openCareer);
  document.getElementById("careerClose")?.addEventListener("click",closeCareer);
  document.getElementById("saveCareer")?.addEventListener("click",saveCurrent);
  document.getElementById("loadCareer")?.addEventListener("click",loadIntoGame);
  document.getElementById("resetCareer")?.addEventListener("click",resetCareer);
  document.getElementById("newspaperClose")?.addEventListener("click",closeNewspaper);
  document.getElementById("newspaperAgain")?.addEventListener("click",()=>{closeNewspaper();document.getElementById("again")?.click()});
  setInterval(tickCareer,250);
}
const bootWait=setInterval(()=>{if(window.__GAME_READY__){clearInterval(bootWait);bootCareer()}},50);
