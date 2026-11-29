const API = (window.SNX_API_BASE || "").replace(/\/$/, "") + "/api";
const screens = [...document.querySelectorAll(".screen")];
let current = 1;
const screenNumbers = document.getElementById("screenNumbers");
function navRender(){
  screenNumbers.innerHTML="";
  // Exactly three screen-number buttons are visible: current and its two successors, wrapping.
  [current, current%8+1, (current+1)%8+1].forEach(n=>{
    const b=document.createElement("button");b.className="screen-number"+(n===current?" active":"");b.textContent=String(n).padStart(2,"0");
    b.setAttribute("aria-label","Go to screen "+n);b.onclick=()=>showScreen(n);screenNumbers.appendChild(b);
  });
}
function showScreen(n){current=Math.max(1,Math.min(8,n));screens.forEach(s=>s.classList.toggle("active",+s.dataset.screen===current));navRender();window.scrollTo({top:0,behavior:"smooth"});}
document.getElementById("prevBtn").onclick=()=>showScreen(current===1?8:current-1);
document.getElementById("nextBtn").onclick=()=>showScreen(current===8?1:current+1);
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showScreen(+b.dataset.go));
navRender();

// Animated digit constellation: random digits 0–9, hues and font sizes 10–50 px.
const digitField=document.getElementById("digit-field");
for(let i=0;i<58;i++){
 const d=document.createElement("span");d.className="floating-digit";d.textContent=Math.floor(Math.random()*10);
 d.style.left=Math.random()*100+"%";d.style.top=Math.random()*100+"%";
 d.style.fontSize=(10+Math.random()*40)+"px";d.style.color=`hsl(${Math.random()*360},90%,${60+Math.random()*20}%)`;
 d.style.setProperty("--dx",(Math.random()*100-50)+"px");d.style.setProperty("--dy",(Math.random()*120-60)+"px");
 d.style.setProperty("--duration",(8+Math.random()*24)+"s");d.style.animationDelay=(-Math.random()*20)+"s";digitField.appendChild(d);
}
const topics=[
["prime","Prime numbers","Exactly two positive divisors (for n > 1)."],
["perfect","Perfect numbers","Sum of proper positive divisors equals n."],
["abundant","Abundant numbers","Sum of proper positive divisors exceeds n."],
["deficient","Deficient numbers","Sum of proper positive divisors is less than n."],
["armstrong","Armstrong / narcissistic","Sum of each digit raised to the digit count equals n."],
["palindrome","Palindrome numbers","Decimal digits read identically forward and backward."],
["triangular","Triangular numbers","n = k(k+1)/2 for an integer k ≥ 0."],
["square","Square numbers","n = k² for an integer k ≥ 0."],
["cube","Cube numbers","n = k³ for an integer k ≥ 0."],
["fibonacci","Fibonacci numbers","Membership in 0, 1, 1, 2, 3, 5, …"],
["harshad","Harshad / Niven","n is divisible by its decimal digit sum."],
["automorphic","Automorphic numbers","n² ends with the decimal digits of n."],
["happy","Happy numbers","Repeated digit-square sums eventually reach 1."],
["factorial","Factorions","Sum of factorials of decimal digits equals n."],
["kaprekar","Kaprekar numbers","Square split into parts whose sum returns n (defined conventionally)."],
["evil","Evil numbers","Binary representation has an even number of 1s."],
["odious","Odious numbers","Binary representation has an odd number of 1s."],
["powerful","Powerful numbers","Every prime divisor p of n has p² dividing n."],
["sphenic","Sphenic numbers","Product of three distinct primes."]
];
function fillSelect(el){topics.forEach(([id,name])=>{let o=document.createElement("option");o.value=id;o.textContent=name;el.appendChild(o);});}
fillSelect(document.getElementById("topicSelect"));fillSelect(document.getElementById("generateTopic"));
document.getElementById("catalogGrid").innerHTML=topics.map(([id,name,desc],i)=>`<article class="catalog-item" style="background:${["#ffe0f0","#d9fff0","#ffe6d4","#e9ddff","#fff4bf","#d8f8ff"][i%6]}"><h2>${name}</h2><p>${desc}</p></article>`).join("");
document.querySelectorAll("[data-value]").forEach(b=>b.onclick=()=>document.getElementById("numberInput").value=b.dataset.value);
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function explore(){
 const n=document.getElementById("numberInput").value,topic=document.getElementById("topicSelect").value;
 const results=document.getElementById("results"),badge=document.getElementById("statusBadge");
 badge.textContent="COMPUTING";
 try{
  if (!window.SNX_API_BASE || window.SNX_API_BASE.includes("YOUR-RENDER-SERVICE")) throw new Error("Python API URL is not configured yet. Complete Phase B, then edit assets/api-config.js.");
  const r=await fetch(`${API}/explore?n=${encodeURIComponent(n)}&topic=${encodeURIComponent(topic)}`);
  const data=await r.json();if(!r.ok)throw new Error(data.error||"Request failed");
  badge.textContent="COMPLETE";
  results.innerHTML=`<h2>${esc(data.number.toLocaleString())}</h2><p>Digit sum: <b>${data.digit_sum}</b> · Digits: <b>${data.digit_count}</b> · Factorization: <b>${esc(data.factorization)}</b></p><div class="result-list">${data.properties.map(x=>`<div class="result-item"><b>${esc(x.name)}</b><span>${x.is_special?"✓ YES":"— NO"}</span></div>`).join("")}</div><p><b>Divisor sum:</b> ${data.proper_divisor_sum} · <b>φ(n):</b> ${data.euler_phi}</p>`;
  document.getElementById("propertyCards").innerHTML=data.insights.map(x=>`<div class="property-card"><strong>${esc(x.label)}</strong>${esc(x.value)}</div>`).join("");
 }catch(e){badge.textContent="ERROR";results.innerHTML=`<p>${esc(e.message)}<br>Start the Python service and retry.</p>`;}
}
document.getElementById("exploreBtn").onclick=explore;
document.getElementById("numberInput").addEventListener("keydown",e=>{if(e.key==="Enter")explore();});
document.getElementById("generateBtn").onclick=async()=>{
 const topic=document.getElementById("generateTopic").value,limit=document.getElementById("searchLimit").value,out=document.getElementById("generated");
 out.textContent="Generating…";
 try{if (!window.SNX_API_BASE || window.SNX_API_BASE.includes("YOUR-RENDER-SERVICE")) throw new Error("Python API URL is not configured yet. Complete Phase B, then edit assets/api-config.js."); const r=await fetch(`${API}/generate?topic=${topic}&limit=${limit}`),d=await r.json();if(!r.ok)throw Error(d.error);
 out.innerHTML=`<b>${esc(d.family)} · searched through ${d.limit}</b><br>${d.values.length?d.values.join(", "):"No terms found within this search limit."}<br><small>Found ${d.values.length} values. This is a bounded computation.</small>`;
 }catch(e){out.textContent=e.message+" — ensure app.py is running.";}
};
fetch(`${API}/catalog`).then(r=>r.json()).then(d=>{if(d.catalog)document.querySelector(".hero-note").title=`${d.catalog.length} implemented number families`;}).catch(()=>{});