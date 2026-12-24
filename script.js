"use strict";
/* Ranna — original Bengali cooking game. Ingredient photos generated for Ranna. */
const $ = id => document.getElementById(id);

const DISHES = [
  { name:"Luchi Alur Dom", bn:"লুচি আলুর দম", price:120, unlock:0, color:"#e9b44c",
    steps:[["Maida dough","#d9b380","maida-dough"],["Roll luchi","#e6c98f","roll-luchi"],["Hot oil","#f4b942","hot-oil"],["Potato","#c98f4e","potato"],["Tomato-ginger","#c7512c","tomato-ginger"],["Garam masala","#7a4a21","garam-masala"]] },
  { name:"Begun Bhaja", bn:"বেগুন ভাজা", price:80, unlock:0, color:"#8e5aa8",
    steps:[["Brinjal slices","#6d3b8a","brinjal"],["Turmeric","#e9a13b","turmeric"],["Salt","#b9c4bb","salt"],["Mustard oil","#d9a51f","mustard-oil"],["Fry golden","#c7512c","fry-golden"]] },
  { name:"Ghugni", bn:"ঘুগনি", price:70, unlock:0, color:"#b06a2c",
    steps:[["White peas","#d9c9a3","white-peas"],["Coconut pieces","#efe6d0","coconut-pieces"],["Onion","#c9a0b4","onion"],["Tomato-ginger","#c7512c","tomato-ginger"],["Garam masala","#7a4a21","garam-masala"],["Coriander","#2e7d46","coriander"]] },
  { name:"Egg Omelette", bn:"ডিমের অমলেট", price:60, unlock:1, color:"#f0b53f",
    steps:[["Beaten eggs","#f4b942","beaten-egg"],["Onion","#c9a0b4","onion"],["Green chilli","#2e7d46","green-chilli"],["Tomato","#c7512c","tomato"],["Salt","#b9c4bb","salt"],["Mustard oil","#d9a51f","mustard-oil"]] },
  { name:"Kolkata Chowmein", bn:"কলকাতা চাউমিন", price:150, unlock:2, color:"#c98a3d",
    steps:[["Noodles","#e9c46a","noodles"],["Cabbage","#a8c686","cabbage"],["Carrot","#e07830","carrot"],["Capsicum","#2e7d46","capsicum"],["Soy sauce","#3a2415","soy-sauce"],["Spring onion","#4a9a4f","spring-onion"]] },
  { name:"Mishti Doi", bn:"মিষ্টি দই", price:100, unlock:1, color:"#f3dfba",
    steps:[["Milk","#e8e2d2","milk"],["Sugar","#cfc4ae","sugar"],["Jaggery","#a05a2c","jaggery"],["Curd culture","#efe6d0","curd"],["Earthen pot","#b0623a","earthen-pot"],["Set slowly","#8a6d3b","earthen-pot"]] },
  { name:"Shorshe Ilish", bn:"সরষে ইলিশ", price:350, unlock:2, color:"#d9a51f",
    steps:[["Ilish fish","#7d99ae","ilish"],["Mustard paste","#d9a51f","mustard-paste"],["Turmeric","#e9a13b","turmeric"],["Green chilli","#2e7d46","green-chilli"],["Mustard oil","#c98f1f","mustard-oil"],["Steam","#9fb3a4","steam"]] },
  { name:"Chingri Malai Curry", bn:"চিংড়ি মালাই কারি", price:320, unlock:3, color:"#f0c297",
    steps:[["Prawns","#e07856","prawns"],["Coconut milk","#efe6d0","coconut-milk"],["Onion","#c9a0b4","onion"],["Ginger","#d9b380","ginger"],["Bay leaf","#4a7a4f","bay-leaf"],["Ghee","#f4b942","ghee"]] },
  { name:"Kosha Mangsho", bn:"কষা মাংস", price:380, unlock:4, color:"#8a3b22",
    steps:[["Mutton","#9c4a3a","mutton"],["Onion","#c9a0b4","onion"],["Ginger-garlic","#d9b380","ginger-garlic"],["Curd","#efe6d0","curd"],["Kashmiri chilli","#c0392b","kashmiri-chilli"],["Slow cook","#7a4a21","slow-cook"]] },
];
const CUSTOMERS = [
  ["Ananya","#c7512c"],["Rahul","#1f6a45"],["Priya","#8e5aa8"],["Arjun","#2563a8"],
  ["Mou","#d97706"],["Sourav","#0f766e"],["Ishita","#be3455"],["Debjit","#5b5bd6"],
  ["Riya","#b45309"],["Kunal","#166534"],["Tania","#9333ea"],["Biplab","#0369a1"],
];
const ORDERS_PER_DAY = 8;

let coins = 0, served = 0, orderIndex = 0, mistakes = 0;
let dish = null, step = 0, phase = "idle"; // idle | ingredients | cooking | done
let patience = 100, patienceTimer = null, cookTimer = null, doneness = 0, heat = 2;
let hints = true, started = false, sound = true;
let pieceCount = 0;
/* Only real cooking ingredients sit in the kadai pile.
   Finished items / actions (rolled luchi-puri, fry golden, steam, earthen
   pot, slow cook, set slowly) never appear as floating pieces, and liquids
   (oil, milk, ghee) show as sauce sheen + bubbles instead of a photo. */
const NO_PIECE = new Set(["roll-luchi","luchi","fry-golden","steam","earthen-pot","slow-cook"]);
const LIQUID = new Set(["hot-oil","mustard-oil","milk","coconut-milk","ghee","soy-sauce"]);
const POWDER = new Set(["turmeric","salt","garam-masala","sugar","kashmiri-chilli","mustard-paste","ginger-garlic","curd","jaggery","beaten-egg","coriander","spring-onion"]);
/* pile slots: centre first, then sides, back row smaller/higher, front biggest */
const SLOTS = [
  {x:40,y:33,s:100,r:-6,tilt:15},{x:24,y:40,s:90,r:9,tilt:19},
  {x:57,y:41,s:92,r:-11,tilt:17},{x:30,y:21,s:76,r:5,tilt:10},
  {x:52,y:20,s:78,r:-4,tilt:12},{x:39,y:50,s:106,r:3,tilt:21},
];
function makeBubbles(){
  const box=$("bubbles"); if(!box || box.childElementCount) return;
  for(let i=0;i<24;i++){
    const b=document.createElement("i");
    const size=6+Math.random()*11;
    b.style.width=b.style.height=size.toFixed(1)+"px";
    b.style.left=(4+Math.random()*90)+"%";
    b.style.setProperty("--rise",(34+Math.random()*46).toFixed(0)+"px");
    b.style.animationDuration=(1.1+Math.random()*1.5).toFixed(2)+"s";
    b.style.animationDelay=(-Math.random()*2.4).toFixed(2)+"s";
    box.appendChild(b);
  }
}
function splashAt(slot,scale=1){
  const sp=document.createElement("div");
  sp.className="splash";
  sp.style.left=`calc(${slot.x}% + ${slot.s/2}px)`;
  sp.style.top=`calc(${slot.y}% + ${slot.s*0.42}px)`;
  sp.style.width=(74*scale)+"px"; sp.style.marginLeft=(-37*scale)+"px";
  $("splashLayer").appendChild(sp);
  setTimeout(()=>sp.remove(),600);
}
function addToKadai(name,img){
  const kadai=$("kadai");
  kadai.classList.add("has-food");
  $("steam").classList.add("soft");
  if(NO_PIECE.has(img)){ /* action/finished step: effect only, no piece */
    if(img==="steam") $("steam").classList.add("on");
    splashAt(SLOTS[0],1.25);
    return;
  }
  if(LIQUID.has(img)){ /* oil/milk/ghee: sheen + bubbles, no floating photo */
    splashAt(SLOTS[0],1.5); splashAt(SLOTS[1],1.1);
    return;
  }
  const slot=SLOTS[Math.min(pieceCount,SLOTS.length-1)];
  const size=POWDER.has(img)?Math.round(slot.s*0.62):slot.s;
  const fig=document.createElement("figure");
  fig.className="piece";
  fig.style.setProperty("--x",slot.x+"%");
  fig.style.setProperty("--y",(slot.y+(POWDER.has(img)?7:0))+"%");
  fig.style.setProperty("--s",size+"px");
  fig.style.setProperty("--r",slot.r+"deg");
  fig.style.setProperty("--tilt",slot.tilt+"deg");
  fig.style.setProperty("--z",String(10+Math.round(slot.y)));
  fig.innerHTML=`<span class="shadow"></span><img src="ingredients/${img}.webp" alt="${name}" title="${name}">`;
  $("inPan").appendChild(fig);
  pieceCount++;
  setTimeout(()=>splashAt(slot,POWDER.has(img)?0.7:1),430);
}
let best = Number(localStorage.getItem("ranna-best") || 0);
$("best").textContent = "₹" + best;

function shuffle(a){ a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function initials(name){ return name.split(/[\s-]+/).map(w=>w[0]).join("").slice(0,2).toUpperCase(); }
let toastT;
function toast(msg){ const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("show"),2600); }
let audioCtx=null;
function beep(freq,dur=0.09,type="sine",gain=0.05){
  if(!sound) return;
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.type=type; o.frequency.value=freq; g.gain.value=gain;
    o.connect(g).connect(audioCtx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime+dur); o.stop(audioCtx.currentTime+dur);
  }catch(e){}
}

function availableDishes(){ return DISHES.filter(d => served >= d.unlock); }

function renderMenu(){
  $("menuList").innerHTML = DISHES.map(d=>{
    const locked = served < d.unlock;
    return `<div class="menu-item${locked?" locked":""}"><b>${locked?"🔒 ":''}${d.name}</b><span>${locked?`Serve ${d.unlock} to unlock`:`${d.bn} · ₹${d.price}`}</span></div>`;
  }).join("");
}

function newOrder(){
  clearInterval(patienceTimer); clearInterval(cookTimer);
  const pool = availableDishes();
  // first two orders are the easy starter dishes, in order, for learning
  dish = orderIndex < 2 ? DISHES[orderIndex] : pool[Math.floor(Math.random()*pool.length)];
  const [cname, ccolor] = CUSTOMERS[Math.floor(Math.random()*CUSTOMERS.length)];
  step = 0; mistakes = 0; doneness = 0; heat = 2; phase = "ingredients"; patience = 100;

  $("avatar").textContent = cname[0]; $("avatar").style.background = ccolor;
  $("customerName").textContent = cname;
  $("orderNo").textContent = `${orderIndex+1}/${ORDERS_PER_DAY}`;
  $("dishName").textContent = dish.name;
  $("dishBn").textContent = dish.bn;
  $("dishPrice").textContent = "₹" + dish.price;
  $("food").style.removeProperty("--sauce");
  $("inPan").innerHTML = "";
  $("splashLayer").innerHTML = "";
  pieceCount = 0;
  makeBubbles();
  $("kadai").classList.remove("has-food","cooking");
  $("steam").classList.remove("on","soft");
  $("cookbox").hidden = true;
  $("serveBtn").hidden = true;
  $("ingredients").hidden = false;
  $("trayTitle").textContent = "Ingredients";
  document.querySelectorAll(".heat button").forEach(b=>b.classList.toggle("active", b.dataset.heat==="2"));
  setFlames(1);
  dish.steps.forEach(s=>{const im=new Image(); im.src=`ingredients/${s[2]}.webp`;});
  renderTray(); renderDots(); updateStepText(); renderMenu();
  updatePatience();

  const seconds = Math.max(34, 52 - orderIndex*2);
  patienceTimer = setInterval(()=>{
    if(phase==="done") return;
    patience -= 100/(seconds*4);
    updatePatience();
    if(patience<=0){ customerLeaves(); }
  },250);
}
function updatePatience(){
  const bar=$("patienceBar");
  bar.style.width = Math.max(0,patience)+"%";
  bar.classList.toggle("low", patience<30);
}
function setFlames(level){
  document.querySelectorAll("#flames i").forEach((f,i)=>{ f.style.opacity = i < level+2 ? "1" : ".22"; });
}
function renderDots(){
  $("dots").innerHTML = dish.steps.map((_,i)=>
    `<i class="${i<step?"done":i===step&&phase==="ingredients"?"now":""}"></i>`).join("");
}
function updateStepText(){
  if(phase==="ingredients"){
    const next = dish.steps[step][0];
    $("stepText").textContent = hints && orderIndex<3 ? `Next: add ${next}` : `Step ${step+1} of ${dish.steps.length} — what goes in?`;
  } else if(phase==="cooking"){
    $("stepText").textContent = "Control the heat. Serve in the green zone.";
  }
}
function renderTray(){
  const items = shuffle(dish.steps.map((s,i)=>({name:s[0],color:s[1],img:s[2],i})));
  $("ingredients").innerHTML = items.map(it=>
    `<button type="button" class="ing" data-i="${it.i}" aria-label="Add ${it.name}"><img src="ingredients/${it.img}.webp" alt="${it.name}" loading="eager" decoding="async"><span>${it.name}</span></button>`).join("");
  document.querySelectorAll(".ing").forEach(btn=>btn.addEventListener("click",()=>tapIngredient(btn)));
  markHint();
}
function markHint(){
  document.querySelectorAll(".ing").forEach(b=>{
    b.classList.toggle("hint", hints && orderIndex<3 && phase==="ingredients" && Number(b.dataset.i)===step);
  });
}
function tapIngredient(btn){
  if(phase!=="ingredients" || btn.classList.contains("used")) return;
  const i = Number(btn.dataset.i);
  if(i===step){
    btn.classList.add("used"); btn.classList.remove("hint");
    const [name,color,img] = dish.steps[step];
    addToKadai(name,img);
    step++; beep(520+step*60);
    $("food").style.setProperty("--sauce",dish.color);
    if(step>=dish.steps.length){ startCooking(); }
    else { renderDots(); updateStepText(); markHint(); }
  } else {
    mistakes++; patience=Math.max(0,patience-4); updatePatience();
    btn.classList.add("wrong"); setTimeout(()=>btn.classList.remove("wrong"),380);
    beep(180,0.12,"square",0.04);
    toast("Not yet — wrong step");
  }
}
function startCooking(){
  phase="cooking"; renderDots(); updateStepText();
  $("trayTitle").textContent = "Cooking";
  $("ingredients").hidden = true;
  $("cookbox").hidden = false;
  $("serveBtn").hidden = false;
  $("kadai").classList.add("cooking");
  $("steam").classList.remove("soft");
  $("steam").classList.add("on");
  setFlames(heat);
  toast("All in. Now cook it right.");
  cookTimer=setInterval(()=>{
    doneness += [0,0.55,1.05,1.9][heat];
    if(doneness>=100){ doneness=100; serve(true); return; }
    $("doneBar").style.width = doneness+"%";
    $("cookState").textContent =
      doneness<45 ? "Cooking…" : doneness<62 ? "Almost…" :
      doneness<=86 ? "Perfect zone" : "Too much heat!";
  },90);
}
document.querySelectorAll(".heat button").forEach(b=>b.addEventListener("click",()=>{
  heat=Number(b.dataset.heat);
  document.querySelectorAll(".heat button").forEach(x=>x.classList.toggle("active",x===b));
  if(phase==="cooking") setFlames(heat);
  beep(300+heat*90,0.06);
}));
$("hintBtn").addEventListener("click",()=>{
  hints=!hints;
  $("hintBtn").setAttribute("aria-pressed",String(hints));
  toast(hints?"Hints on":"Hints off");
  markHint(); if(dish) updateStepText();
});
$("serveBtn").addEventListener("click",()=>serve(false));

function serve(burnt){
  if(phase!=="cooking") return;
  phase="done"; clearInterval(cookTimer); clearInterval(patienceTimer);
  $("doneBar").style.width = doneness+"%";
  let quality, stars;
  if(burnt || doneness>94){ quality=0.25; stars=1; }
  else if(doneness>=62 && doneness<=86){ quality=1; stars=3; }
  else if(doneness>=45 && doneness<62){ quality=0.7; stars=2; }
  else if(doneness>86){ quality=0.65; stars=2; }
  else { quality=0.45; stars=1; }
  if(mistakes>=3 && stars>1) stars--;
  const tip = Math.round(dish.price*0.25*(patience/100)*quality);
  const earned = Math.round(dish.price*quality) + tip - mistakes*5;
  const pay = Math.max(10, earned);
  coins += pay; served++;
  $("coins").textContent=coins; $("served").textContent=served;
  beep(stars===3?880:560,0.16); if(stars===3) setTimeout(()=>beep(1174,0.18),130);
  const label = burnt?"Burnt!":stars===3?"Perfect!":stars===2?"Good":"Underdone";
  toast(`${"★".repeat(stars)}${"☆".repeat(3-stars)} ${label} ${dish.name} · +₹${pay}`);
  $("stepText").textContent = `${label} Served ${dish.name}.`;
  next();
}
function customerLeaves(){
  if(phase==="done") return;
  phase="done"; clearInterval(patienceTimer); clearInterval(cookTimer);
  beep(220,0.2,"square",0.04);
  toast("Customer left — too slow");
  $("stepText").textContent = "Customer left. Next order…";
  next();
}
function next(){
  orderIndex++;
  renderMenu();
  setTimeout(()=>{ orderIndex>=ORDERS_PER_DAY ? endDay() : newOrder(); }, 1500);
}
function endDay(){
  phase="done";
  if(coins>best){ best=coins; localStorage.setItem("ranna-best",String(best)); $("best").textContent="₹"+best; }
  showSheet("Day complete",
    served>=7 ? "Bhalo ranna! The stall is famous tonight." :
    served>=4 ? "Good day at the stall. Come back tomorrow." :
                "Slow day. Faster steps, watch the green zone.",
    [["₹"+coins,"Earned"],[""+served,"Served"],["₹"+best,"Best day"]],
    "Next day");
}
function showSheet(title,text,stats,btn){
  $("sheetTitle").textContent=title;
  $("sheetText").textContent=text;
  $("sheetStats").innerHTML=(stats||[]).map(s=>`<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("");
  $("sheetBtn").innerHTML=btn+' <kbd>Space</kbd>';
  $("overlay").hidden=false;
}
$("sheetBtn").addEventListener("click",()=>{
  $("overlay").hidden=true;
  coins=0; served=0; orderIndex=0;
  $("coins").textContent=0; $("served").textContent=0;
  started=true; newOrder();
});


/* scene UI: recipe book, sound, space key */
function toggleMenu(force){
  const p=$("menuPanel");
  p.hidden = force!==undefined ? !force : !p.hidden;
  if(!p.hidden) renderMenu();
}
$("bookBtn").addEventListener("click",()=>toggleMenu());
$("menuBtn").addEventListener("click",()=>toggleMenu());
$("menuClose").addEventListener("click",()=>toggleMenu(false));
$("soundBtn").addEventListener("click",()=>{
  sound=!sound;
  $("soundBtn").setAttribute("aria-pressed",String(sound));
  toast(sound?"Sound on":"Sound off");
  if(sound) beep(660,0.08);
});
document.addEventListener("keydown",e=>{
  if(e.code!=="Space" || e.repeat) return;
  if(!$("overlay").hidden){ e.preventDefault(); $("sheetBtn").click(); }
  else if(phase==="cooking"){ e.preventDefault(); serve(false); }
});

/* first screen: menu preview behind a start sheet */
dish = DISHES[0]; step=0;
$("dishBn").textContent = dish.bn;
renderMenu(); renderDots();
showSheet("Ranna",
  "Bengali night-market kitchen. Add each dish's ingredients in the right order, control the heat, and serve in the green zone before patience runs out. Hints guide your first three orders.",
  [["9","Dishes"],["8","Orders a day"],["★","Earn tips"]],
  "Start cooking");
if("serviceWorker" in navigator){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }
