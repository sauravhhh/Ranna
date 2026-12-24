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
const NO_PIECE = new Set(["maida-dough","roll-luchi","luchi","fry-golden","steam","earthen-pot","slow-cook"]);
const LIQUID = new Set(["hot-oil","mustard-oil","milk","coconut-milk","ghee","soy-sauce"]);
const POWDER = new Set(["turmeric","salt","garam-masala","sugar","kashmiri-chilli","mustard-paste","ginger-garlic","curd","jaggery","beaten-egg","coriander","spring-onion"]);
/* ---- 3D pile: each ingredient lands as MANY small cutout pieces ----
   Pieces are tight centre crops of the ingredient photo (no bowl, no rim),
   clipped to irregular chunk shapes, scattered over the sauce ellipse in
   depth layers: back pieces smaller/darker/higher, front pieces bigger,
   brighter and lower, overlapping each other like a real pile. */
const LEAFY = new Set(["coriander","spring-onion","bay-leaf","cabbage"]);
function makeBubbles(){
  const box=$("bubbles"); if(!box || box.childElementCount) return;
  for(let i=0;i<30;i++){
    const b=document.createElement("i");
    const size=5+Math.random()*12;
    b.style.width=b.style.height=size.toFixed(1)+"px";
    b.style.left=(3+Math.random()*92)+"%";
    b.style.setProperty("--rise",(36+Math.random()*50).toFixed(0)+"px");
    b.style.animationDuration=(0.9+Math.random()*1.4).toFixed(2)+"s";
    b.style.animationDelay=(-Math.random()*2.4).toFixed(2)+"s";
    box.appendChild(b);
  }
}
function seeded(seed){ let t=seed; return ()=>{ t=(t*1103515245+12345)%2147483648; return t/2147483648; }; }
function seedOf(str){ let h=7; for(const c of str) h=(h*31+c.charCodeAt(0))%100000; return h; }
function splashAt(x,y,scale=1){
  const sp=document.createElement("div");
  sp.className="splash";
  sp.style.left=x+"%"; sp.style.top=y+"%";
  sp.style.width=(64*scale)+"px"; sp.style.height=(22*scale)+"px";
  sp.style.margin=(-11*scale)+"px 0 0 "+(-32*scale)+"px";
  $("splashLayer").appendChild(sp);
  setTimeout(()=>sp.remove(),620);
}
function sauceBlob(color,x,y,w,delay){
  const b=document.createElement("div");
  b.className="sauce-blob";
  b.style.left=x+"%"; b.style.top=y+"%";
  b.style.width=w+"px"; b.style.height=(w*0.42)+"px";
  b.style.background=`radial-gradient(50% 50% at 42% 34%, ${color}ee, ${color}99 58%, ${color}00 78%)`;
  b.style.animationDelay=delay+"ms";
  b.style.zIndex=String(4+Math.round(y/6));
  $("inPan").appendChild(b);
}
function addToKadai(name,img,color){
  const kadai=$("kadai");
  kadai.classList.add("has-food");
  $("steam").classList.add("soft");
  const rnd=seeded(seedOf(img)+pieceCount*977);
  if(NO_PIECE.has(img)){ /* action/finished step: effect only, no piece */
    if(img==="steam") $("steam").classList.add("on");
    splashAt(50,46,1.5);
    return;
  }
  if(LIQUID.has(img)){ /* oil/milk/ghee: glossy pool spreading over the pile */
    sauceBlob(color||"#e9a13b",50,48,240,0);
    sauceBlob("#fff3d6",44,42,130,90);
    splashAt(50,47,1.8); splashAt(38,52,1.1); splashAt(62,52,1.1);
    return;
  }
  const powder=POWDER.has(img), leafy=LEAFY.has(img);
  const count = powder?18 : leafy?13 : img==="noodles"?11 : 14;
  /* sauce mound under this ingredient, tinted by it, before pieces land */
  sauceBlob(color||dish.color, 50+(rnd()*14-7), 47+(rnd()*10-5), powder?150:205, 0);
  for(let i=0;i<count;i++){
    /* scatter inside the sauce ellipse; depth from vertical position */
    const ang=rnd()*Math.PI*2, rad=Math.sqrt(rnd());
    const x=50+Math.cos(ang)*rad*23.5;
    const y=47+Math.sin(ang)*rad*15;
    const depth=(y-30)/34;                    /* 0 back .. 1 front */
    const base = powder?16+rnd()*14 : leafy?30+rnd()*20 : 46+rnd()*30;
    const size = base*(0.62+depth*0.62);      /* perspective scale */
    const fig=document.createElement("figure");
    fig.className="piece"+(powder?" speck":"")+(leafy?" leaf":"");
    fig.style.left=x+"%"; fig.style.top=y+"%";
    fig.style.width=size+"px"; fig.style.height=(size*(powder?0.8:0.78+rnd()*0.3))+"px";
    fig.style.zIndex=String(10+Math.round(y));
    fig.style.animationDelay=(i*46)+"ms";
    fig.style.setProperty("--fall",(-120-rnd()*70)+"px");
    fig.style.setProperty("--spin",((rnd()*70-35)).toFixed(0)+"deg");
    fig.style.setProperty("--bob-d",(1.3+rnd()*0.9).toFixed(2)+"s");
    fig.style.setProperty("--bob-delay",(0.7+rnd()*0.8).toFixed(2)+"s");
    /* tight crop of the photo centre: chunk texture, never the bowl */
    const zoom=powder?460:340+rnd()*190;
    const bx=30+rnd()*40, by=28+rnd()*44;
    const bright=(0.82+depth*0.34).toFixed(2);
    fig.innerHTML=
      `<span class="shadow"></span>`+
      `<span class="chunk shape-${i%6}" style="background-image:url('ingredients/${img}.webp');`+
      `background-size:${zoom.toFixed(0)}%;background-position:${bx.toFixed(0)}% ${by.toFixed(0)}%;`+
      `transform:rotate(${(rnd()*80-40).toFixed(0)}deg) rotateX(${(8+depth*16).toFixed(0)}deg);`+
      `filter:brightness(${bright}) saturate(${(0.92+depth*0.25).toFixed(2)}) contrast(1.06)${depth<0.25?" blur(.5px)":""}">`+
      `<i class="coat"></i><i class="gloss"></i></span>`;
    fig.title=name;
    $("inPan").appendChild(fig);
    if(i%3===0) setTimeout(()=>splashAt(x,y+3,0.55+depth*0.5),430+i*46);
  }
  pieceCount++;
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
    addToKadai(name,img,color);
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
